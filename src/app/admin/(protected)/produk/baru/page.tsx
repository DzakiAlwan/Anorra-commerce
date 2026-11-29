import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/session";
import { listCatalogCategories } from "@/server/queries/catalog";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await listCatalogCategories();

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <Link
          href="/admin/produk"
          className="text-sm font-semibold text-zinc-500 transition-colors hover:text-primary"
        >
          ← Kembali ke daftar produk
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-primary">Produk</p>
        <h1 className="mt-1 text-2xl font-bold">Tambah produk baru</h1>
        <p className="text-sm text-zinc-600">
          Isi informasi dasar produk. Gambar dan varian bisa ditambahkan setelah produk dibuat.
        </p>
      </div>

      {categories.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line bg-white p-6 text-sm text-zinc-600">
          Belum ada kategori. Jalankan seed database terlebih dahulu.
        </p>
      ) : (
        <ProductForm categories={categories} />
      )}
    </div>
  );
}
