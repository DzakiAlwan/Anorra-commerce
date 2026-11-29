"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { formatRupiah } from "@/lib/money";

export function CartView() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-white px-6 py-16 text-center shadow">
        <p className="font-display text-2xl font-bold text-ink">Keranjang masih kosong</p>
        <p className="mt-2 text-[13px] text-zinc-600">
          Tambahkan produk dari katalog untuk mulai belanja.
        </p>
        <Link
          href="/produk"
          className="mt-6 inline-flex items-center justify-center rounded-full border border-primary bg-primary px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-transparent hover:text-primary"
        >
          Lihat katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <section className="rounded-lg bg-white shadow">
        <div className="hidden grid-cols-[1fr_110px_130px_110px_40px] border-b border-line bg-surface px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 md:grid">
          <span>Produk</span>
          <span className="text-center">Harga</span>
          <span className="text-center">Jumlah</span>
          <span className="text-right">Total</span>
          <span />
        </div>

        {items.map((item) => (
          <article
            key={item.variantId}
            className="grid gap-4 border-b border-line px-6 py-5 last:border-0 md:grid-cols-[1fr_110px_130px_110px_40px] md:items-center"
          >
            <div className="flex gap-4">
              <Link
                href={`/produk/${item.slug}`}
                className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-100"
              >
                <Image
                  src={item.imageUrl ?? "/images/tailstore/products/1.jpg"}
                  alt={item.name}
                  fill
                  unoptimized
                  sizes="64px"
                  className="rounded-lg object-cover"
                />
              </Link>
              <div className="min-w-0">
                <Link
                  href={`/produk/${item.slug}`}
                  className="text-[13px] font-medium text-ink hover:text-primary"
                >
                  {item.name}
                </Link>
                <p className="mt-1 text-[11px] text-zinc-500">
                  {item.size} · {item.color}
                </p>
              </div>
            </div>

            <p className="text-[13px] font-bold text-primary md:text-center">
              {formatRupiah(item.price)}
            </p>

            <div className="flex w-fit items-center gap-2 md:mx-auto">
              <button
                type="button"
                aria-label="Kurangi jumlah"
                onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                disabled={item.quantity <= 1}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-primary bg-primary text-lg text-white transition-colors hover:bg-transparent hover:text-primary disabled:pointer-events-none disabled:opacity-50"
              >
                −
              </button>
              <span className="w-8 text-center text-[13px] font-semibold text-ink">
                {item.quantity}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah"
                onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                disabled={item.quantity >= 99}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-primary bg-primary text-lg text-white transition-colors hover:bg-transparent hover:text-primary disabled:pointer-events-none disabled:opacity-50"
              >
                +
              </button>
            </div>

            <p className="text-[13px] font-bold text-primary md:text-right">
              {formatRupiah(item.price * item.quantity)}
            </p>

            <button
              type="button"
              aria-label={`Hapus ${item.name}`}
              onClick={() => removeItem(item.variantId)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-red-50 hover:text-red-600"
            >
              ×
            </button>
          </article>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 text-[12px]">
          <Link href="/produk" className="font-semibold text-primary hover:underline">
            Lanjut belanja
          </Link>
          <button
            type="button"
            onClick={clearCart}
            className="text-zinc-500 hover:text-red-600"
          >
            Kosongkan keranjang
          </button>
        </div>
      </section>

      <aside className="h-fit rounded-lg bg-white p-6 shadow">
        <h2 className="font-display text-2xl font-bold text-ink">Ringkasan pesanan</h2>
        <dl className="mt-6 space-y-3 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-zinc-500">Jumlah item</dt>
            <dd className="text-ink">{itemCount}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3">
            <dt className="text-zinc-500">Subtotal</dt>
            <dd className="font-display text-xl font-bold text-primary">{formatRupiah(subtotal)}</dd>
          </div>
        </dl>
        <Link
          href="/checkout"
          className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-primary bg-primary px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-transparent hover:text-primary"
        >
          Lanjut ke checkout
        </Link>
        <p className="mt-3 text-[11px] text-zinc-400">Ongkir dihitung di halaman checkout.</p>
      </aside>
    </div>
  );
}
