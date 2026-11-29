import Link from "next/link";
import type { CustomerOrderRef } from "@/server/services/orders";

type OrderHistoryListProps = {
  orders: CustomerOrderRef[];
};

export function OrderHistoryList({ orders }: OrderHistoryListProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-white p-10 text-center shadow">
        <p className="text-2xl font-bold text-ink">Belum ada pesanan untuk akun ini</p>
        <p className="mt-1 text-sm text-zinc-600">
          Pesanan yang kamu buat dengan akun ini akan muncul di sini.
        </p>
        <Link
          href="/produk"
          className="mt-6 inline-flex items-center justify-center rounded-full border border-primary bg-primary px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-transparent hover:text-primary"
        >
          Mulai belanja
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {orders.map((order) => (
        <li key={order.orderNumber}>
          <Link
            href={`/pesanan/${order.orderNumber}?token=${encodeURIComponent(order.accessToken)}`}
            className="flex items-center justify-between gap-4 rounded-lg border border-line bg-white p-4 shadow transition-colors hover:border-primary"
          >
            <span>
              <span className="block font-semibold text-ink">{order.orderNumber}</span>
              <span className="block text-sm text-zinc-500">
                Dibuat{" "}
                {new Date(order.createdAt).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </span>
            <span className="text-sm font-semibold text-primary">Lihat detail</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
