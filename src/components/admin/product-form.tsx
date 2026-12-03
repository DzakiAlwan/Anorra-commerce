"use client";

import { useActionState, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { upsertProductAction } from "@/server/actions/products";

type VariantRow = {
  key: string;
  id: string;
  size: string;
  color: string;
  sku: string;
  priceOverride: string;
  stock: string;
};

type VariantData = {
  id: string;
  size: string;
  color: string;
  sku: string;
  priceOverride: number | null;
  stock: number;
};

type ProductFormProps = {
  categories: { id: string; name: string }[];
  product?: {
    id: string;
    name: string;
    categoryId: string;
    price: number;
    status: string;
    description: string | null;
  };
  variants?: VariantData[];
  gallery?: ReactNode;
};

function createKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `new-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function toVariantRow(variant?: VariantData): VariantRow {
  return {
    key: variant?.id ?? createKey(),
    id: variant?.id ?? "",
    size: variant?.size ?? "",
    color: variant?.color ?? "",
    sku: variant?.sku ?? "",
    priceOverride: variant?.priceOverride === null || variant?.priceOverride === undefined
      ? ""
      : String(variant.priceOverride),
    stock: variant?.stock === undefined ? "1" : String(variant.stock),
  };
}

export function ProductForm({ categories, product, variants = [], gallery }: ProductFormProps) {
  const [state, formAction] = useActionState(upsertProductAction, null);
  const [rows, setRows] = useState<VariantRow[]>(() =>
    variants.length > 0 ? variants.map(toVariantRow) : [toVariantRow()],
  );

  const activeRows = rows.filter(
    (row) =>
      row.size.trim().length > 0 &&
      row.color.trim().length > 0 &&
      row.sku.trim().length > 0,
  );

  const payload = activeRows.map((row) => ({
    id: row.id,
    size: row.size,
    color: row.color,
    sku: row.sku,
    priceOverride: row.priceOverride,
    stock: row.stock,
  }));

  function updateRow(key: string, field: keyof Omit<VariantRow, "key">, value: string) {
    setRows((previous) =>
      previous.map((row) => (row.key === key ? { ...row, [field]: value } : row)),
    );
  }

  function addRow() {
    setRows((previous) => [...previous, toVariantRow()]);
  }

  function removeRow(key: string) {
    setRows((previous) => previous.filter((row) => row.key !== key));
  }

  return (
    <form action={formAction} className="space-y-6 rounded-lg bg-white p-6 shadow">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="variants" value={JSON.stringify(payload)} />

      {state?.error ? (
        <div
          role="alert"
          className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm font-medium text-primary"
        >
          {state.error}
        </div>
      ) : null}

      <div className="space-y-1">
        <label htmlFor="name" className="text-sm font-semibold">
          Nama produk
        </label>
        <input
          id="name"
          name="name"
          defaultValue={product?.name ?? ""}
          required
          minLength={3}
          maxLength={120}
          className="w-full rounded-full border border-line px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
        />
        <p className="text-xs text-zinc-500">Slug dibuat otomatis dari nama produk.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="categoryId" className="text-sm font-semibold">
            Kategori
          </label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={product?.categoryId ?? ""}
            required
            className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
          >
            <option value="" disabled>
              Pilih kategori
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="price" className="text-sm font-semibold">
            Harga dasar (Rp)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min={0}
            step={1000}
            defaultValue={product?.price ?? 0}
            required
            className="w-full rounded-full border border-line px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="status" className="text-sm font-semibold">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={product?.status ?? "DRAFT"}
          className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
        >
          <option value="DRAFT">Draft (belum tampil di katalog)</option>
          <option value="ACTIVE">Aktif (tampil di katalog)</option>
          <option value="ARCHIVED">Arsip</option>
        </select>
      </div>

      <div className="space-y-1">
        <label htmlFor="description" className="text-sm font-semibold">
          Deskripsi
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={product?.description ?? ""}
          rows={4}
          maxLength={2000}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
        />
      </div>

      {gallery ? <section className="space-y-4 border-t border-line pt-6">{gallery}</section> : null}

      <section className="space-y-4 border-t border-line pt-6">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
            Ukuran, warna & stok
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Setiap baris adalah satu varian. Ukuran dan stok menentukan pilihan yang tersedia di
            katalog. Harga varian kosong akan memakai harga dasar.
          </p>
        </div>

        {rows.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line bg-surface px-4 py-3 text-sm text-zinc-500">
            Belum ada varian. Tambahkan minimal satu varian agar produk bisa dipesan.
          </p>
        ) : null}

        <div className="space-y-3">
          {rows.map((row, index) => (
            <div key={row.key} className="space-y-3 rounded-lg border border-line bg-surface p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">Varian {index + 1}</p>
                <button
                  type="button"
                  onClick={() => removeRow(row.key)}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Hapus varian
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1">
                  <label htmlFor={`size-${row.key}`} className="text-xs font-semibold text-zinc-600">
                    Ukuran
                  </label>
                  <input
                    id={`size-${row.key}`}
                    value={row.size}
                    onChange={(event) => updateRow(row.key, "size", event.target.value)}
                    placeholder="Contoh: M"
                    className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={`color-${row.key}`} className="text-xs font-semibold text-zinc-600">
                    Warna
                  </label>
                  <input
                    id={`color-${row.key}`}
                    value={row.color}
                    onChange={(event) => updateRow(row.key, "color", event.target.value)}
                    placeholder="Contoh: Hitam"
                    className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={`sku-${row.key}`} className="text-xs font-semibold text-zinc-600">
                    SKU
                  </label>
                  <input
                    id={`sku-${row.key}`}
                    value={row.sku}
                    onChange={(event) => updateRow(row.key, "sku", event.target.value)}
                    placeholder="Contoh: ANR-BASIC-M-HITAM"
                    className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={`stock-${row.key}`} className="text-xs font-semibold text-zinc-600">
                    Stok tersedia
                  </label>
                  <input
                    id={`stock-${row.key}`}
                    type="number"
                    min={0}
                    step={1}
                    value={row.stock}
                    onChange={(event) => updateRow(row.key, "stock", event.target.value)}
                    className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`price-${row.key}`}
                    className="text-xs font-semibold text-zinc-600"
                  >
                    Harga varian (opsional)
                  </label>
                  <input
                    id={`price-${row.key}`}
                    type="number"
                    min={0}
                    step={1000}
                    value={row.priceOverride}
                    onChange={(event) => updateRow(row.key, "priceOverride", event.target.value)}
                    placeholder="Ikuti harga dasar"
                    className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
        >
          + Tambah ukuran/varian
        </button>
      </section>

      <SubmitButton label={product ? "Simpan perubahan" : "Simpan produk"} />
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center rounded-full border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-transparent hover:text-primary disabled:pointer-events-none disabled:opacity-60"
    >
      {pending ? "Menyimpan..." : label}
    </button>
  );
}
