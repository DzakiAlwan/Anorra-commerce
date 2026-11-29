import { createHash, timingSafeEqual } from "node:crypto";
import { getEnv } from "@/lib/env";

export type MidtransNotification = {
  transaction_status: string;
  order_id: string;
  gross_amount: string;
  signature_key: string;
  status_code: string;
  fraud_status?: string;
  payment_type?: string;
  transaction_time?: string;
};

export type MidtransTransactionStatus = Omit<MidtransNotification, "signature_key"> & {
  signature_key?: string;
};

export type SnapTransactionInput = {
  orderId: string;
  amount: number;
  customer: {
    firstName: string;
    email: string;
    phone: string;
  };
  address?: {
    line1: string;
    line2?: string | null;
    city: string;
    province: string;
    postalCode: string;
  };
  items: {
    name: string;
    price: number;
    quantity: number;
  }[];
  finishUrl?: string;
};

export type SnapTransactionResponse = {
  token: string;
  redirect_url: string;
};

export type MidtransConfig = {
  ready: boolean;
  reason?: string;
  serverKey: string;
  clientKey: string;
  isProduction: boolean;
  snapScriptUrl: string;
  apiBaseUrl: string;
  statusApiBaseUrl: string;
};

function readMidtransFields(value: unknown): MidtransTransactionStatus | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const record = value as Record<string, unknown>;
  const required = ["transaction_status", "order_id", "gross_amount", "status_code"] as const;

  for (const key of required) {
    if (typeof record[key] !== "string" && typeof record[key] !== "number") {
      return null;
    }
  }

  return {
    transaction_status: String(record.transaction_status),
    order_id: String(record.order_id),
    gross_amount: String(record.gross_amount),
    status_code: String(record.status_code),
    signature_key: typeof record.signature_key === "string" ? record.signature_key : undefined,
    fraud_status: record.fraud_status === undefined ? undefined : String(record.fraud_status),
    payment_type: record.payment_type === undefined ? undefined : String(record.payment_type),
    transaction_time:
      record.transaction_time === undefined ? undefined : String(record.transaction_time),
  };
}

export function parseMidtransNotification(value: unknown): MidtransNotification | null {
  const parsed = readMidtransFields(value);

  if (!parsed || !parsed.signature_key) {
    return null;
  }

  return { ...parsed, signature_key: parsed.signature_key };
}

export function getMidtransConfig(): MidtransConfig {
  const env = getEnv();
  const isProduction = env.MIDTRANS_IS_PRODUCTION === "true";
  const serverKey = env.MIDTRANS_SERVER_KEY ?? "";
  const clientKey = env.MIDTRANS_CLIENT_KEY ?? "";

  let reason: string | undefined;

  if (!serverKey) {
    reason = "MIDTRANS_SERVER_KEY belum diisi di .env.";
  } else if (!clientKey) {
    reason = "MIDTRANS_CLIENT_KEY belum diisi di .env.";
  }

  return {
    ready: !reason,
    reason,
    serverKey,
    clientKey,
    isProduction,
    snapScriptUrl: isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js",
    apiBaseUrl: isProduction
      ? "https://app.midtrans.com/snap/v1"
      : "https://app.sandbox.midtrans.com/snap/v1",
    statusApiBaseUrl: isProduction
      ? "https://api.midtrans.com/v2"
      : "https://api.sandbox.midtrans.com/v2",
  };
}

export function verifyMidtransSignature(notification: MidtransTransactionStatus): boolean {
  const config = getMidtransConfig();

  if (!config.ready || !notification.signature_key) {
    return false;
  }

  const expected = createHash("sha512")
    .update(
      `${notification.order_id}${notification.status_code}${notification.gross_amount}${config.serverKey}`,
    )
    .digest("hex");

  const received = Buffer.from(notification.signature_key.toLowerCase());
  const expectedBuffer = Buffer.from(expected);

  if (received.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(received, expectedBuffer);
}

export async function createSnapTransaction(
  input: SnapTransactionInput,
): Promise<SnapTransactionResponse> {
  const config = getMidtransConfig();

  if (!config.ready) {
    throw new Error(config.reason ?? "Midtrans belum dikonfigurasi.");
  }

  const authorization = Buffer.from(`${config.serverKey}:`).toString("base64");

  const payload = {
    transaction_details: {
      order_id: input.orderId,
      gross_amount: input.amount,
    },
    customer_details: {
      first_name: input.customer.firstName,
      email: input.customer.email,
      phone: input.customer.phone,
      ...(input.address
        ? {
            billing_address: {
              first_name: input.customer.firstName,
              phone: input.customer.phone,
              address: input.address.line1,
              ...(input.address.line2 ? { extended_address: input.address.line2 } : {}),
              city: input.address.city,
              postal_code: input.address.postalCode,
              country_code: "IDN",
            },
            shipping_address: {
              first_name: input.customer.firstName,
              phone: input.customer.phone,
              address: input.address.line1,
              ...(input.address.line2 ? { extended_address: input.address.line2 } : {}),
              city: input.address.city,
              postal_code: input.address.postalCode,
              country_code: "IDN",
            },
          }
        : {}),
    },
    item_details: input.items,
    ...(input.finishUrl ? { callbacks: { finish: input.finishUrl } } : {}),
  };

  const response = await fetch(`${config.apiBaseUrl}/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${authorization}`,
    },
    body: JSON.stringify(payload),
  });

  const raw = await response.text();

  if (!response.ok) {
    throw new Error(`Midtrans menolak transaksi (${response.status}): ${raw.slice(0, 200)}`);
  }

  const data = JSON.parse(raw) as Partial<SnapTransactionResponse>;

  if (!data.token) {
    throw new Error("Midtrans tidak mengembalikan Snap token.");
  }

  return { token: data.token, redirect_url: data.redirect_url ?? "" };
}

export async function fetchMidtransTransactionStatus(
  orderId: string,
): Promise<MidtransTransactionStatus> {
  const config = getMidtransConfig();

  if (!config.ready) {
    throw new Error(config.reason ?? "Midtrans belum dikonfigurasi.");
  }

  const authorization = Buffer.from(`${config.serverKey}:`).toString("base64");

  const response = await fetch(`${config.statusApiBaseUrl}/${encodeURIComponent(orderId)}/status`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Basic ${authorization}`,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  const raw = await response.text();

  if (!response.ok) {
    throw new Error(`Midtrans menolak cek status (${response.status}): ${raw.slice(0, 200)}`);
  }

  let data: unknown;

  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("Respons status Midtrans tidak valid.");
  }

  const parsed = readMidtransFields(data);

  if (!parsed) {
    throw new Error("Respons status Midtrans tidak lengkap.");
  }

  if (parsed.order_id !== orderId) {
    throw new Error("Nomor pesanan pada status Midtrans tidak cocok.");
  }

  return parsed;
}
