import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageUploadForm } from "@/components/admin/image-upload-form";
import { ProductForm } from "@/components/admin/product-form";
import { ProductImageGallery } from "@/components/admin/product-image-gallery";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { listCatalogCategories } from "@/server/queries/catalog";

export const dynamic = "force-dynamic";

type EditProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function EditProductPage({ params }: EditProductPageProps) {
  await requireAdmin();
  const { slug } = await params;
  const db = getDb();

  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        categoryId: true,
        price: true,
        status: true,
        description: true,
        _count: { select: { images: true, variants: true } },
        images: {
          orderBy: { position: "asc" },
          select: { id: true, url: true, alt: true, position: true },
        },
        variants: {
          orderBy: [{ color: "asc" }, { size: "asc" }],
          select: {
            id: true,
            size: true,
            color: true,
            sku: true,
            priceOverride: true,
            stock: true,
          },
        },
      },
    }),
    listCatalogCategories(),
  ]);

  if (!product) notFound();

  const gallery = (
    <div id="galeri" className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Galeri</p>
        <h2 className="mt-1 text-xl font-bold">Gambar produk</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Unggah tampak depan, belakang, dipakai model, atau closeup. Klik gambar untuk melihatnya
          lebih besar.
        </p>
      </div>
      <ImageUploadForm slug={product.slug} />
      <ProductImageGallery images={product.images} productName={product.name} />
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/produk"
            className="text-sm font-semibold text-zinc-500 transition-colors hover:text-primary"
          >
            ← Kembali ke daftar produk
          </Link>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-primary">Produk</p>
          <h1 className="mt-1 text-2xl font-bold">Edit produk</h1>
          <p className="text-sm text-zinc-600">
            {product._count.images} gambar · {product._count.variants} varian
          </p>
        </div>
      </div>

      <ProductForm
        categories={categories}
        product={product}
        variants={product.variants}
        gallery={gallery}
      />
    </div>
  );
}
