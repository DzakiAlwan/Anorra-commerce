"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { formatRupiah } from "@/lib/money";
import type { CatalogProductVariant } from "@/server/queries/catalog";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL"];

const CART_ACTION_CLASS =
  "inline-flex h-11 flex-1 items-center justify-center rounded-full border border-primary bg-primary px-6 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-transparent hover:text-primary disabled:pointer-events-none disabled:opacity-50";

function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const indexA = SIZE_ORDER.indexOf(a.toUpperCase());
    const indexB = SIZE_ORDER.indexOf(b.toUpperCase());

    if (indexA === -1 && indexB === -1) return a.localeCompare(b);
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });
}

type VariantPickerProps = {
  basePrice: number;
  variants: CatalogProductVariant[];
  isActive: boolean;
  isLoggedIn: boolean;
};

export function VariantPicker({
  basePrice,
  variants,
  isActive,
  isLoggedIn,
}: VariantPickerProps) {
  const { addItem } = useCart();

  const colors = useMemo(() => [...new Set(variants.map((variant) => variant.color))], [variants]);

  const [selectedColor, setSelectedColor] = useState<string>(colors.length === 1 ? colors[0] : "");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);

  const sizes = useMemo(() => {
    const visible = variants
      .filter((variant) => selectedColor === "" || variant.color === selectedColor)
      .map((variant) => variant.size);

    return sortSizes([...new Set(visible)]);
  }, [variants, selectedColor]);

  const selectedVariant =
    selectedColor !== "" && selectedSize !== ""
      ? (variants.find(
          (variant) => variant.color === selectedColor && variant.size === selectedSize,
        ) ?? null)
      : null;

  const price = selectedVariant?.priceOverride ?? basePrice;
  const maxQuantity = Math.min(99, Math.max(1, selectedVariant?.stock ?? 1));
  const canAdd =
    isActive &&
    selectedVariant !== null &&
    selectedVariant.stock > 0 &&
    quantity <= selectedVariant.stock;
  const soldOut = variants.every((variant) => variant.stock === 0);

  function chooseColor(color: string) {
    setSelectedColor(color);
    setQuantity(1);
    setNotice(null);

    if (
      selectedSize !== "" &&
      !variants.some((variant) => variant.color === color && variant.size === selectedSize)
    ) {
      setSelectedSize("");
    }
  }

  function chooseSize(size: string) {
    setSelectedSize(size);
    setQuantity(1);
    setNotice(null);
  }

  function addToCart() {
    if (!selectedVariant) return;

    addItem(selectedVariant.id, quantity);

    setNotice(`${selectedVariant.size} · ${selectedVariant.color} (${quantity}pcs) ditambahkan.`);
  }

  if (variants.length === 0) {
    return <p className="text-[13px] text-zinc-600">Varian produk belum tersedia.</p>;
  }

  return (
    <div className="space-y-6">
      <p className="font-display text-3xl font-bold text-primary">{formatRupiah(price)}</p>

      {soldOut ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-700">
          Stok habis. Produk ini sedang tidak tersedia untuk dipesan.
        </p>
      ) : null}

      {colors.length > 1 ? (
        <div className="space-y-2">
          <p className="text-[12px] font-bold uppercase tracking-wider text-ink">Warna</p>
          <div
            role="group"
            aria-label="Pilih warna"
            className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
          >
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={selectedColor === color}
                onClick={() => chooseColor(color)}
                className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors ${
                  selectedColor === color
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-white text-ink hover:border-primary hover:text-primary"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        <p className="text-[12px] font-bold uppercase tracking-wider text-ink">Ukuran</p>
        <div
          role="group"
          aria-label="Pilih ukuran"
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
        >
          {sizes.map((size) => {
            const inStock = variants.some(
              (variant) =>
                (selectedColor === "" || variant.color === selectedColor) &&
                variant.size === size &&
                variant.stock > 0,
            );

            return (
              <button
                key={size}
                type="button"
                disabled={!inStock}
                aria-pressed={selectedSize === size}
                onClick={() => chooseSize(size)}
                className={`min-w-12 shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors ${
                  selectedSize === size
                    ? "border-primary bg-primary text-white"
                    : inStock
                      ? "border-line bg-white text-ink hover:border-primary hover:text-primary"
                      : "cursor-not-allowed border-red-200 bg-red-50 text-red-500 line-through"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-11 w-fit items-center gap-2 rounded-full border border-line bg-white px-2">
          <button
            type="button"
            aria-label="Kurangi jumlah"
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            disabled={quantity <= 1}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-primary bg-primary text-base text-white transition-colors hover:bg-transparent hover:text-primary disabled:pointer-events-none disabled:opacity-50"
          >
            −
          </button>
          <span className="w-6 text-center text-[13px] font-bold text-ink">{quantity}</span>
          <button
            type="button"
            aria-label="Tambah jumlah"
            onClick={() => setQuantity((current) => Math.min(maxQuantity, current + 1))}
            disabled={quantity >= maxQuantity}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-primary bg-primary text-base text-white transition-colors hover:bg-transparent hover:text-primary disabled:pointer-events-none disabled:opacity-50"
          >
            +
          </button>
        </div>

        {isLoggedIn ? (
          <button
            type="button"
            disabled={!canAdd}
            onClick={addToCart}
            className={CART_ACTION_CLASS}
          >
            Tambah ke keranjang
          </button>
        ) : (
          <Link href="/masuk" className={CART_ACTION_CLASS}>
            Masuk untuk membeli
          </Link>
        )}
      </div>

      {selectedVariant ? (
        <p className="text-[12px] text-zinc-500">
          {selectedVariant.stock > 0
            ? `Stok tersedia: ${selectedVariant.stock}`
            : "Stok habis untuk varian ini"}
          {" · "}SKU {selectedVariant.sku}
        </p>
      ) : (
        <p className="text-[12px] text-zinc-400">Pilih warna dan ukuran terlebih dahulu.</p>
      )}

      {!isActive ? (
        <p className="rounded-lg border border-line bg-surface px-4 py-3 text-[13px] text-charcoal">
          Produk ini belum aktif atau sudah diarsipkan, sehingga tidak bisa dipesan.
        </p>
      ) : null}

      {notice ? (
        <p role="status" className="text-[13px] text-primary">
          {notice}{" "}
          <Link href="/keranjang" className="font-medium underline">
            Lihat keranjang
          </Link>
        </p>
      ) : null}
    </div>
  );
}
