import type { Metadata } from "next";
import Link from "next/link";
import { OrderHistoryList } from "@/components/orders/order-history-list";
import { requireCustomer } from "@/lib/session";
import { getOrdersForCustomer } from "@/server/services/orders";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesanan saya",
  robots: { index: false, follow: false },
};

export default async function OrdersPage() {
  const session = await requireCustomer();
  const orders = await getOrdersForCustomer(session.userId);

  return (
    <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-10">
      <nav className="mb-8 flex items-center gap-2 text-[12px] text-zinc-500">
        <Link href="/" className="hover:text-primary">
          Beranda
        </Link>
        <span>/</span>
        <span className="text-ink">Pesanan saya</span>
      </nav>

      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
          Pesanan
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">Pesanan saya</h1>
        <p className="mt-2 text-[13px] text-zinc-600">
          Riwayat pesanan untuk akun kamu.
        </p>
      </header>

      <OrderHistoryList orders={orders} />
    </div>
  );
}
