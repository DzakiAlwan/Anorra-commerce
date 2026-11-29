import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { getDb } from "@/lib/db";
import { formatRupiah } from "@/lib/money";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

type AdminOrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

const PAYMENT_STATUS_META: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Menunggu pembayaran", className: "bg-amber-100 text-amber-800" },
  PAID: { label: "Lunas", className: "bg-emerald-100 text-emerald-800" },
  FAILED: { label: "Gagal", className: "bg-red-100 text-red-800" },
  EXPIRED: { label: "Kedaluwarsa", className: "bg-zinc-200 text-zinc-700" },
  REFUNDED: { label: "Dikembalikan", className: "bg-sky-100 text-sky-800" },
};

export default async function AdminOrderDetailPage({ params }: AdminOrderDetailPageProps) {
  await requireAdmin();
  const { id } = await params;
  const db = getDb();

  const order = await db.order.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      address: true,
      items: true,
      payment: true,
      shipment: true,
    },
  });

  if (!order) notFound();

  return (
    <div className="space-y-10">
      <div>
        <Link
          href="/admin/pesanan"
          className="text-sm font-semibold text-zinc-500 transition-colors hover:text-primary"
        >
          ← Kembali ke daftar pesanan
        </Link>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Detail pesanan
            </p>
            <h1 className="mt-1 text-2xl font-bold">Pesanan {order.orderNumber}</h1>
            <p className="text-zinc-600">
              Dipesan pada {order.createdAt.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })}
            </p>
          </div>
          <OrderStatusForm orderId={order.id} currentStatus={order.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <section className="overflow-hidden rounded-lg bg-white shadow">
            <div className="border-b border-line bg-surface px-6 py-4 text-sm font-bold uppercase tracking-wider text-primary">
              Item pesanan
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-b border-line">
                      <td className="px-6 py-4">
                        <div className="font-semibold">{item.nameSnapshot}</div>
                        <div className="text-xs text-zinc-500">{item.variantSnapshot}</div>
                      </td>
                      <td className="px-6 py-4 text-center">{item.quantity}x</td>
                      <td className="px-6 py-4 text-right">
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-line bg-surface">
                  <tr>
                    <td colSpan={2} className="px-6 py-2 text-right text-zinc-500">
                      Subtotal
                    </td>
                    <td className="px-6 py-2 text-right">{formatRupiah(order.subtotal)}</td>
                  </tr>
                  <tr>
                    <td colSpan={2} className="px-6 py-2 text-right text-zinc-500">
                      Ongkir
                    </td>
                    <td className="px-6 py-2 text-right">{formatRupiah(order.shippingCost)}</td>
                  </tr>
                  <tr className="text-base font-bold">
                    <td colSpan={2} className="px-6 py-4 text-right">
                      Total
                    </td>
                    <td className="px-6 py-4 text-right text-primary">{formatRupiah(order.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="space-y-4 rounded-lg bg-white p-6 shadow">
            <h2 className="border-b border-line pb-2 text-sm font-bold uppercase tracking-wider text-primary">
              Informasi pelanggan
            </h2>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Nama</p>
              <p className="font-semibold">{order.user.name ?? "Tamu"}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Email</p>
              <p>{order.user.email}</p>
            </div>
          </section>

          <section className="space-y-4 rounded-lg bg-white p-6 shadow">
            <h2 className="border-b border-line pb-2 text-sm font-bold uppercase tracking-wider text-primary">
              Alamat pengiriman
            </h2>
            <div className="space-y-1 text-sm">
              <p className="font-semibold">{order.address.recipient}</p>
              <p>{order.address.phone}</p>
              <p>{order.address.line1}</p>
              {order.address.line2 ? <p>{order.address.line2}</p> : null}
              <p>
                {order.address.city}, {order.address.province} {order.address.postalCode}
              </p>
            </div>
          </section>

          <section className="space-y-3 rounded-lg bg-white p-6 shadow">
            <h2 className="border-b border-line pb-2 text-sm font-bold uppercase tracking-wider text-primary">
              Pembayaran
            </h2>
            {order.payment ? (
              <div className="space-y-1 text-sm">
                <p>
                  Status:{" "}
                  {(() => {
                    const meta = PAYMENT_STATUS_META[order.payment.status] ?? {
                      label: order.payment.status,
                      className: "bg-zinc-100 text-zinc-700",
                    };

                    return (
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${meta.className}`}
                      >
                        {meta.label}
                      </span>
                    );
                  })()}
                </p>
                <p className="text-zinc-600">Provider: {order.payment.provider}</p>
                <p className="text-zinc-600">Jumlah: {formatRupiah(order.payment.amount)}</p>
                {order.payment.paidAt ? (
                  <p className="text-zinc-600">
                    Dibayar: {order.payment.paidAt.toLocaleString("id-ID")}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="text-sm text-zinc-600">Belum ada tagihan.</p>
            )}
          </section>

          <section className="space-y-3 rounded-lg bg-white p-6 shadow">
            <h2 className="border-b border-line pb-2 text-sm font-bold uppercase tracking-wider text-primary">
              Pengiriman
            </h2>
            {order.shipment ? (
              <div className="space-y-1 text-sm">
                <p>
                  {order.shipment.courier} {order.shipment.service}
                </p>
                <p className="text-zinc-600">Biaya: {formatRupiah(order.shipment.cost)}</p>
                <p className="text-zinc-600">
                  Resi: {order.shipment.trackingNumber ?? "Belum tersedia"}
                </p>
              </div>
            ) : (
              <p className="text-sm text-zinc-600">Belum ada data pengiriman.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
