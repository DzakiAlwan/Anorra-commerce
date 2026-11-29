import Link from "next/link";
import { getDb } from "@/lib/db";
import { formatRupiah } from "@/lib/money";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

const REVENUE_STATUSES = ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"] as const;
const LOW_STOCK_THRESHOLD = 5;

export default async function AdminDashboardPage() {
  await requireAdmin();
  const db = getDb();

  const [totalOrders, revenue, pendingOrders, lowStockVariants, recentOrders] = await Promise.all([
    db.order.count(),
    db.order.aggregate({
      where: { status: { in: [...REVENUE_STATUSES] } },
      _sum: { total: true },
    }),
    db.order.count({ where: { status: "PENDING" } }),
    db.variant.count({ where: { stock: { lte: LOW_STOCK_THRESHOLD } } }),
    db.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Ikhtisar toko</p>
        <h1 className="mt-1 text-2xl font-bold">Dashboard</h1>
        <p className="text-zinc-600">Ringkasan penjualan dan stok toko.</p>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total pesanan" value={totalOrders.toString()} />
        <StatCard
          title="Omzet terbayar"
          value={formatRupiah(revenue._sum.total ?? 0)}
          tone="emerald"
        />
        <StatCard
          title="Menunggu pembayaran"
          value={pendingOrders.toString()}
          tone="amber"
        />
        <StatCard
          title={`Stok menipis (≤ ${LOW_STOCK_THRESHOLD})`}
          value={lowStockVariants.toString()}
          href="/admin/produk"
          tone="amber"
        />
      </div>

      <section className="overflow-hidden rounded-lg bg-white shadow">
        <div className="flex items-center justify-between border-b border-line bg-surface px-6 py-4">
          <h2 className="text-lg font-bold">Pesanan terbaru</h2>
          <Link
            href="/admin/pesanan"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Lihat semua
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="px-6 py-8 text-sm text-zinc-600">Belum ada pesanan masuk.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/pesanan/${order.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm transition-colors hover:bg-surface"
                >
                  <span>
                    <span className="block font-semibold">{order.orderNumber}</span>
                    <span className="block text-zinc-500">
                      {order.user.name ?? "Tamu"} · {order.user.email}
                    </span>
                  </span>
                  <span className="flex items-center gap-4">
                    <span className="text-zinc-500">
                      {order.createdAt.toLocaleDateString("id-ID")}
                    </span>
                    <span className="font-semibold">{formatRupiah(order.total)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
  href,
  tone = "primary",
}: {
  title: string;
  value: string;
  href?: string;
  tone?: "primary" | "emerald" | "amber";
}) {
  const valueColor =
    tone === "emerald" ? "text-emerald-600" : tone === "amber" ? "text-amber-600" : "text-primary";

  const content = (
    <>
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{title}</p>
      <p className={`mt-2 text-3xl font-bold ${valueColor}`}>{value}</p>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-lg bg-white p-6 shadow transition-shadow hover:shadow-md"
      >
        {content}
      </Link>
    );
  }

  return <div className="rounded-lg bg-white p-6 shadow">{content}</div>;
}
