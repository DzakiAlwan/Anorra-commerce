"use server";

import { revalidatePath } from "next/cache";
import { OrderStatus } from "@/generated/prisma/enums";
import { checkoutInputSchema, orderStatusSchema } from "@/lib/validation";
import { getEnv } from "@/lib/env";
import {
  createSnapTransaction,
  fetchMidtransTransactionStatus,
  getMidtransConfig,
  verifyMidtransSignature,
} from "@/lib/midtrans";
import {
  createOrder,
  failMidtransOrder,
  settleMockPayment,
  settleMidtransOrder,
} from "@/server/services/orders";
import { getCustomerSession, requireAdmin } from "@/lib/session";
import { getDb } from "@/lib/db";
import { revalidateStockViews } from "@/server/revalidate";

export type CreateOrderResult =
  { ok: true; orderNumber: string; accessToken: string } | { ok: false; message: string };

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

export async function createOrderAction(formData: FormData): Promise<CreateOrderResult> {
  let items: unknown;

  try {
    items = JSON.parse(readField(formData, "items") || "[]");
  } catch {
    return { ok: false, message: "Data keranjang tidak valid." };
  }

  const parsed = checkoutInputSchema.safeParse({
    email: readField(formData, "email"),
    shippingId: readField(formData, "shippingId"),
    items,
    address: {
      recipient: readField(formData, "recipient"),
      phone: readField(formData, "phone"),
      line1: readField(formData, "line1"),
      line2: readField(formData, "line2"),
      city: readField(formData, "city"),
      province: readField(formData, "province"),
      postalCode: readField(formData, "postalCode"),
    },
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data checkout tidak valid.",
    };
  }

  try {
    const session = await getCustomerSession();
    const order = await createOrder(parsed.data, session?.userId);

    revalidatePath("/pesanan");

    return { ok: true, orderNumber: order.orderNumber, accessToken: order.accessToken };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Gagal membuat pesanan.",
    };
  }
}

export type PaymentActionState = {
  status: "idle" | "success" | "pending" | "error";
  message: string;
};

export async function updateOrderStatusAction(orderId: string, status: OrderStatus) {
  await requireAdmin();

  const parsed = orderStatusSchema.safeParse(status);

  if (!parsed.success || orderId.length === 0) {
    throw new Error("Status pesanan tidak valid.");
  }

  const db = getDb();

  await db.order.update({
    where: { id: orderId },
    data: { status: parsed.data },
  });

  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath("/admin/pesanan");
  revalidatePath("/admin");
}

export async function payOrderAction(
  _prevState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const orderNumber = readField(formData, "orderNumber");
  const accessToken = readField(formData, "accessToken");

  if (orderNumber.length === 0 || accessToken.length === 0) {
    return { status: "error", message: "Pesanan tidak valid." };
  }

  try {
    const result = await settleMockPayment(orderNumber, accessToken);

    revalidatePath(`/pesanan/${orderNumber}`);
    revalidatePath("/pesanan");
    revalidateStockViews();

    return {
      status: "success",
      message:
        result.status === "already_paid"
          ? "Pesanan ini sudah lunas sebelumnya."
          : "Pembayaran berhasil disimulasikan. Stok sudah dikurangi.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Pembayaran gagal diproses.",
    };
  }
}

export type CreateMidtransPaymentResult =
  | {
      ok: true;
      snapToken: string;
      clientKey: string;
      scriptUrl: string;
      redirectUrl: string;
    }
  | { ok: false; error: string };

export async function createMidtransPaymentAction(
  orderNumber: string,
  accessToken: string,
): Promise<CreateMidtransPaymentResult> {
  const db = getDb();

  const order = await db.order.findFirst({
    where: { orderNumber, accessToken },
    include: {
      user: { select: { email: true } },
      address: true,
      items: true,
      payment: true,
    },
  });

  if (!order || !order.payment) {
    return { ok: false, error: "Pesanan atau tagihan tidak ditemukan." };
  }

  if (order.status === "PAID" || order.payment.status === "PAID") {
    return { ok: false, error: "Pesanan ini sudah lunas." };
  }

  const config = getMidtransConfig();

  if (!config.ready) {
    return { ok: false, error: config.reason ?? "Midtrans belum dikonfigurasi." };
  }

  // Reuse snapToken jika masih ada dan pesanan belum lunas
  if (order.payment.snapToken && order.payment.status === "PENDING") {
    return {
      ok: true,
      snapToken: order.payment.snapToken,
      clientKey: config.clientKey,
      scriptUrl: config.snapScriptUrl,
      redirectUrl: `${getEnv().APP_URL ?? "http://localhost:3000"}/pesanan/${orderNumber}?token=${encodeURIComponent(accessToken)}`,
    };
  }

  const env = getEnv();
  const siteUrl = env.APP_URL ?? "http://localhost:3000";
  const finishUrl = `${siteUrl}/pesanan/${orderNumber}?token=${encodeURIComponent(accessToken)}`;

  const items = order.items.map((item) => ({
    name: `${item.nameSnapshot} (${item.variantSnapshot})`.slice(0, 100),
    price: item.unitPrice,
    quantity: item.quantity,
  }));

  if (order.shippingCost > 0) {
    items.push({
      name: "Ongkos kirim",
      price: order.shippingCost,
      quantity: 1,
    });
  }

  // Generate midtransOrderId unik jika belum ada
  let midtransOrderId = order.payment.midtransOrderId;
  if (!midtransOrderId) {
    midtransOrderId = `ANORRA-${orderNumber}-${Date.now()}`;
  }

  try {
    const snap = await createSnapTransaction({
      orderId: midtransOrderId,
      amount: order.total,
      customer: {
        firstName: order.address.recipient,
        email: order.user.email,
        phone: order.address.phone,
      },
      address: {
        line1: order.address.line1,
        line2: order.address.line2,
        city: order.address.city,
        province: order.address.province,
        postalCode: order.address.postalCode,
      },
      items,
      finishUrl,
    });

    // Simpan snapToken dan midtransOrderId ke database
    await db.payment.update({
      where: { id: order.payment.id },
      data: {
        snapToken: snap.token,
        midtransOrderId,
        externalId: midtransOrderId,
      },
    });

    return {
      ok: true,
      snapToken: snap.token,
      clientKey: config.clientKey,
      scriptUrl: config.snapScriptUrl,
      redirectUrl: snap.redirect_url,
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Gagal membuat transaksi Midtrans.",
    };
  }
}

export async function confirmMidtransPaymentAction(
  orderNumber: string,
  accessToken: string,
): Promise<PaymentActionState> {
  const db = getDb();

  const order = await db.order.findFirst({
    where: { orderNumber, accessToken },
    select: {
      id: true,
      total: true,
      status: true,
      payment: { select: { status: true } },
    },
  });

  if (!order) {
    return { status: "error", message: "Pesanan tidak ditemukan." };
  }

  if (order.status === "PAID" || order.payment?.status === "PAID") {
    return { status: "success", message: "Pembayaran sudah dikonfirmasi sebelumnya." };
  }

  try {
    const midtransStatus = await fetchMidtransTransactionStatus(orderNumber);

    if (midtransStatus.signature_key && !verifyMidtransSignature(midtransStatus)) {
      return { status: "error", message: "Signature Midtrans tidak valid." };
    }

    const grossAmount = Number(midtransStatus.gross_amount);

    if (!Number.isFinite(grossAmount) || Math.round(grossAmount) !== order.total) {
      return { status: "error", message: "Jumlah pembayaran tidak sesuai dengan tagihan." };
    }

    const transactionStatus = midtransStatus.transaction_status.toLowerCase();

    if (
      transactionStatus === "settlement" ||
      (transactionStatus === "capture" && midtransStatus.fraud_status === "accept")
    ) {
      const result = await settleMidtransOrder(orderNumber);

      revalidatePath(`/pesanan/${orderNumber}`);
      revalidatePath("/pesanan");
      revalidateStockViews();

      return {
        status: "success",
        message:
          result.status === "already_paid"
            ? "Pembayaran sudah dikonfirmasi sebelumnya."
            : "Pembayaran berhasil. Stok sudah dikurangi.",
      };
    }

    if (["expire", "cancel", "deny"].includes(transactionStatus)) {
      await failMidtransOrder(orderNumber, transactionStatus === "expire" ? "EXPIRED" : "FAILED");

      revalidatePath(`/pesanan/${orderNumber}`);
      revalidatePath("/pesanan");

      return {
        status: "error",
        message:
          transactionStatus === "expire"
            ? "Tagihan sudah kedaluwarsa. Silakan buat pesanan baru."
            : "Pembayaran ditolak atau dibatalkan.",
      };
    }

    return {
      status: "pending",
      message: `Pembayaran belum dikonfirmasi Midtrans (status: ${transactionStatus}).`,
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Gagal mengonfirmasi pembayaran.",
    };
  }
}
