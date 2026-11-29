import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import {
  getMidtransConfig,
  parseMidtransNotification,
  verifyMidtransSignature,
} from "@/lib/midtrans";
import { failMidtransOrder, settleMidtransOrder } from "@/server/services/orders";
import { revalidateStockViews } from "@/server/revalidate";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ status: "error", message: "Body tidak valid." }, { status: 400 });
  }

  const notification = parseMidtransNotification(payload);

  if (!notification) {
    return Response.json(
      { status: "error", message: "Data notifikasi tidak lengkap." },
      { status: 400 },
    );
  }

  const config = getMidtransConfig();

  if (!config.ready) {
    return Response.json({ status: "error", message: config.reason }, { status: 500 });
  }

  if (!verifyMidtransSignature(notification)) {
    return Response.json({ status: "error", message: "Signature tidak valid." }, { status: 401 });
  }

  const db = getDb();
  const order = await db.order.findUnique({
    where: { orderNumber: notification.order_id },
    select: { id: true, total: true, status: true },
  });

  if (!order) {
    return Response.json({ status: "error", message: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  const grossAmount = Number(notification.gross_amount);

  if (!Number.isFinite(grossAmount) || Math.round(grossAmount) !== order.total) {
    return Response.json({ status: "error", message: "Jumlah tidak sesuai." }, { status: 400 });
  }

  const transactionStatus = notification.transaction_status.toLowerCase();

  try {
    if (
      transactionStatus === "settlement" ||
      (transactionStatus === "capture" && notification.fraud_status === "accept")
    ) {
      await settleMidtransOrder(notification.order_id);
    } else if (["expire", "cancel", "deny"].includes(transactionStatus)) {
      await failMidtransOrder(
        notification.order_id,
        transactionStatus === "expire" ? "EXPIRED" : "FAILED",
      );
    }

    revalidatePath(`/pesanan/${notification.order_id}`);
    revalidatePath("/pesanan");
    revalidateStockViews();

    return Response.json({ status: "ok" });
  } catch (error) {
    console.error("Midtrans webhook gagal:", error);

    return Response.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Gagal memproses notifikasi.",
      },
      { status: 500 },
    );
  }
}
