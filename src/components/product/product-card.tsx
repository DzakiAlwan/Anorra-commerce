import Image from "next/image";
import Link from "next/link";
import { formatRupiah } from "@/lib/money";
import type { CatalogProduct } from "@/server/queries/catalog";

type ProductCardProps = {
  product: CatalogProduct;
};

const STATUS_META: Record<string, { label: string; className: string }> = {
  DRAFT: { label: "Draft", className: "bg-amber-100 text-amber-800" },
  ARCHIVED: { label: "Arsip", className: "bg-red-100 text-red-800" },
};

export function ProductCard({ product }: ProductCardProps) {
  const variantSummary = [
    product.colors.length > 0 ? `${product.colors.length} warna` : null,
    product.sizes.length > 0 ? `Ukuran ${product.sizes.join(", ")}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="group rounded-lg bg-white p-3 shadow-lg transition-shadow duration-300 hover:shadow-xl">
      <Link href={`/produk/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-zinc-100">
          {product.image ? (
            <Image
              src={product.image.url}
              alt={product.image.alt ?? product.name}
              fill
              unoptimized
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="rounded-lg object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : null}

          {STATUS_META[product.status] ? (
            <span
              className={`absolute left-3 top-3 rounded-full px-2 py-1 text-[10px] font-medium ${STATUS_META[product.status].className}`}
            >
              {STATUS_META[product.status].label}
            </span>
          ) : null}
        </div>

        <div className="px-1 pb-1 pt-4">
          <h2 className="truncate text-lg font-semibold text-ink transition-colors group-hover:text-primary">
            {product.name}
          </h2>
          <p className="mt-1 text-xs text-muted">{product.category.name}</p>
          <p className="mt-2 text-lg font-bold text-primary">
            {product.fromPrice < product.price
              ? `Mulai ${formatRupiah(product.fromPrice)}`
              : formatRupiah(product.price)}
          </p>

          <p className="mt-1 text-xs text-muted">
            {variantSummary ? `${variantSummary} · ` : null}Stok{" "}
            <span
              className={
                product.totalStock === 0
                  ? "font-semibold text-red-600"
                  : product.totalStock <= 5
                    ? "font-semibold text-amber-600"
                    : "text-ink"
              }
            >
              {product.totalStock}
              {product.totalStock === 0 ? " (habis)" : product.totalStock <= 5 ? " (menipis)" : ""}
            </span>
          </p>

          <span className="mt-4 inline-flex items-center justify-center rounded-full border border-primary bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-transparent group-hover:text-primary">
            Lihat produk
          </span>
        </div>
      </Link>
    </article>
  );
}
