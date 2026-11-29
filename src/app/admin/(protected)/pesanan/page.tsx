import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { getDb } from "@/lib/db";
import { formatRupiah } from "@/lib/money";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesanan",
};

export default async function AdminOrdersPage() {
  await requireAdmin();
  const db = getDb();

  const orders = await db.order.findMany({
    include: {
      user: { select: { name: true, email: true } },
      payment: { select: { status: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Transaksi</p>
        <h1 className="mt-1 text-2xl font-bold">Pesanan</h1>
        <p className="text-zinc-600">Pantau dan kelola pesanan masuk.</p>
      </header>

      {orders.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line bg-white p-8 text-sm text-zinc-600">
          Belum ada pesanan. Pesanan baru akan muncul di sini.
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg bg-white shadow">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line bg-surface">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    No. pesanan
                  </th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Pelanggan
                  </th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Status
                  </th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Pembayaran
                  </th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Total
                  </th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-line transition-colors hover:bg-surface">
                    <td className="px-6 py-4 font-mono">{order.orderNumber}</td>
                    <td className="px-6 py-4">
                      <div className="font-semibold">{order.user.name ?? "Tamu"}</div>
                      <div className="text-zinc-500">{order.user.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 text-zinc-600">{order.payment?.status ?? "—"}</td>
                    <td className="px-6 py-4 font-semibold">{formatRupiah(order.total)}</td>
                    <td className="px-6 py-4 text-zinc-500">
                      {order.createdAt.toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/pesanan/${order.id}`}
                        className="font-semibold text-primary hover:underline"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
