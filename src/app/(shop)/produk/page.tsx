import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product/product-card";
import { ProductFilters } from "@/components/product/product-filters";
import { listCatalogCategories, listCatalogProducts } from "@/server/queries/catalog";

export const metadata: Metadata = {
  title: "Katalog",
  description: "Jelajahi katalog produk Anorra.Studio dan temukan ukuran yang pas.",
};

type CatalogSearchParams = Promise<Record<string, string | string[] | undefined>>;

function readParam(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim().slice(0, 100) ?? "";
}

export default function CatalogPage({ searchParams }: { searchParams: CatalogSearchParams }) {
  return (
    <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-10">
      <nav className="mb-8 flex items-center gap-2 text-[12px] text-zinc-500">
        <Link href="/" className="hover:text-primary">
          Beranda
        </Link>
        <span>/</span>
        <span className="text-ink">Katalog</span>
      </nav>

      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
          Anorra Collection
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">Semua produk</h1>
        <p className="mt-2 text-[13px] text-zinc-600">Cari dan filter produk sesuai kebutuhan.</p>
      </header>

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CatalogContent({ searchParams }: { searchParams: CatalogSearchParams }) {
  const params = await searchParams;
  const query = readParam(params.q);
  const categorySlug = readParam(params.kategori);

  const [categories, products] = await Promise.all([
    listCatalogCategories(),
    listCatalogProducts({ query, categorySlug }),
  ]);

  return (
    <>
      <ProductFilters categories={categories} query={query} categorySlug={categorySlug} />

      <p className="mt-8 text-[12px] uppercase tracking-wider text-zinc-400">
        {products.length > 0
          ? `${products.length} produk ditemukan`
          : "Belum ada produk yang cocok"}
      </p>

      {products.length > 0 ? (
        <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-dashed border-line bg-white px-6 py-14 text-center shadow">
          <p className="font-display text-2xl font-bold text-ink">Produk tidak ditemukan</p>
          <p className="mt-2 text-[13px] text-zinc-600">Coba kata kunci lain atau reset filter.</p>
          <Link
            href="/produk"
            className="mt-5 inline-flex items-center justify-center rounded-full border border-primary bg-primary px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-transparent hover:text-primary"
          >
            Lihat semua produk
          </Link>
        </div>
      )}
    </>
  );
}

function CatalogSkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-[74px] animate-pulse rounded-lg bg-white shadow" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <div className="aspect-[3/4] animate-pulse rounded-lg bg-zinc-100" />
            <div className="h-3 w-2/3 animate-pulse rounded-lg bg-zinc-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
