import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-10">
      <nav className="mb-8 flex items-center gap-2 text-[12px] text-zinc-500">
        <Link href="/" className="hover:text-primary">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/keranjang" className="hover:text-primary">
          Keranjang
        </Link>
        <span>/</span>
        <span className="text-ink">Checkout</span>
      </nav>

      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
          Checkout
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">Alamat & pengiriman</h1>
        <p className="mt-2 text-[13px] text-zinc-600">
          Lengkapi alamat, pilih kurir, lalu periksa ringkasan biaya.
        </p>
      </header>

      <CheckoutView />
    </div>
  );
}
