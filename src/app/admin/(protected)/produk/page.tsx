import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getDb } from "@/lib/db";
import { formatRupiah } from "@/lib/money";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produk",
};

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft",
  ACTIVE: "Aktif",
  ARCHIVED: "Arsip",
};

export default async function AdminProductsPage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Katalog</p>
          <h1 className="mt-1 text-2xl font-bold">Produk</h1>
          <p className="text-zinc-600">Daftar semua produk di toko Anda.</p>
        </div>
        <Link
          href="/admin/produk/baru"
          className="inline-flex items-center rounded-full border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-transparent hover:text-primary"
        >
          Tambah produk
        </Link>
      </header>

      <Suspense fallback={<p className="text-sm text-zinc-500">Memuat produk...</p>}>
        <ProductList />
      </Suspense>
    </div>
  );
}

async function ProductList() {
  const db = getDb();
  const products = await db.product.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      price: true,
      _count: { select: { images: true, variants: true } },
      variants: { select: { stock: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  if (products.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line bg-white p-8 text-sm text-zinc-600">
        Belum ada produk. Jalankan seed atau tambahkan produk baru.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-lg bg-white shadow">
      {products.map((product) => {
        const totalStock = product.variants.reduce((total, variant) => total + variant.stock, 0);

        return (
          <li key={product.id}>
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface">
              <span className="min-w-0">
                <span className="block font-semibold">{product.name}</span>
                <span className="block text-sm text-zinc-500">
                  {STATUS_LABEL[product.status] ?? product.status} · {product._count.images} gambar
                  · {product._count.variants} varian ·{" "}
                  <span
                    className={
                      totalStock === 0
                        ? "font-semibold text-red-600"
                        : totalStock <= 5
                          ? "font-semibold text-amber-600"
                          : undefined
                    }
                  >
                    Stok {totalStock}
                    {totalStock === 0 ? " (habis)" : totalStock <= 5 ? " (menipis)" : ""}
                  </span>{" "}
                  · {formatRupiah(product.price)}
                </span>
              </span>
              <div className="flex items-center gap-4 text-sm">
                <Link
                  href={`/admin/produk/${product.slug}#galeri`}
                  className="font-medium text-zinc-500 transition-colors hover:text-primary"
                >
                  Gambar
                </Link>
                <Link
                  href={`/admin/produk/${product.slug}`}
                  className="font-semibold text-primary hover:underline"
                >
                  Edit
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
