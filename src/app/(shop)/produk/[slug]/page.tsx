import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCustomerSession } from "@/lib/session";
import { ProductGallery } from "@/components/product/product-gallery";
import { VariantPicker } from "@/components/product/variant-picker";
import { getCatalogProductBySlug } from "@/server/queries/catalog";

type ProductParams = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: ProductParams }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogProductBySlug(slug);

  if (!product) {
    return { title: "Produk tidak ditemukan" };
  }

  return {
    title: product.name,
    description: product.description ?? `${product.name} dari kategori ${product.category.name}.`,
  };
}

export default function ProductDetailPage({ params }: { params: ProductParams }) {
  return (
    <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-10">
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
    </div>
  );
}

async function ProductDetail({ params }: { params: ProductParams }) {
  const { slug } = await params;
  const product = await getCatalogProductBySlug(slug);
  const session = await getCustomerSession().catch(() => null);

  if (!product) {
    notFound();
  }

  return (
    <article className="space-y-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] text-zinc-500">
        <Link href="/" className="hover:text-primary">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/produk" className="hover:text-primary">
          Katalog
        </Link>
        <span>/</span>
        <Link
          href={`/produk?kategori=${product.category.slug}`}
          className="hover:text-primary"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <ProductGallery images={product.images} productName={product.name} />

        <div className="space-y-7">
          <div className="space-y-3 border-b border-line pb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
              {product.category.name}
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
              {product.name}
            </h1>
            {product.status !== "ACTIVE" ? (
              <span className="inline-flex rounded-full border border-line bg-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-700">
                {product.status === "DRAFT" ? "Draft" : "Arsip"}
              </span>
            ) : null}
          </div>

          <VariantPicker
            key={product.id}
            basePrice={product.price}
            variants={product.variants}
            isActive={product.status === "ACTIVE"}
            isLoggedIn={Boolean(session)}
          />

          {product.description ? (
            <div className="border-b border-line pb-6">
              <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-ink">
                Deskripsi produk
              </h2>
              <p className="text-[13px] leading-relaxed text-zinc-600">{product.description}</p>
            </div>
          ) : null}

          <div className="space-y-2 border-b border-line pb-6 text-[13px] text-zinc-600">
            <p>
              Stok dihitung per varian setelah pembayaran terkonfirmasi.
            </p>
            <p className="text-zinc-400">SKU tersedia pada detail varian yang dipilih.</p>
          </div>
        </div>
      </div>
    </article>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
      <div className="aspect-[3/4] animate-pulse rounded-lg bg-zinc-100" />
      <div className="space-y-4">
        <div className="h-3 w-24 animate-pulse rounded-lg bg-zinc-100" />
        <div className="h-9 w-3/4 animate-pulse bg-zinc-100" />
        <div className="h-6 w-32 animate-pulse bg-zinc-100" />
        <div className="h-11 w-full animate-pulse bg-zinc-100" />
        <div className="h-11 w-full animate-pulse bg-zinc-100" />
      </div>
    </div>
  );
}
