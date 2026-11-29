"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { DeleteImageButton } from "@/components/admin/delete-image-button";

export type ProductImageItem = {
  id: string;
  url: string;
  alt: string | null;
  position: number;
};

export function ProductImageGallery({
  images,
  productName,
}: {
  images: ProductImageItem[];
  productName: string;
}) {
  const [preview, setPreview] = useState<ProductImageItem | null>(null);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPreview(null);
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  if (images.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line bg-white p-6 text-center text-sm text-zinc-600">
        Belum ada gambar. Unggah gambar pertama di atas.
      </p>
    );
  }

  return (
    <>
      <ul className="flex flex-wrap gap-3">
        {images.map((image) => (
          <li key={image.id} className="w-24">
            <button
              type="button"
              onClick={() => setPreview(image)}
              aria-label={`Lihat gambar ${image.alt ?? productName}`}
              className="relative block aspect-4/5 w-24 overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-primary"
            >
              <Image
                src={image.url}
                alt={image.alt ?? productName}
                fill
                unoptimized
                sizes="96px"
                className="object-cover"
              />
            </button>
            <p className="mt-1 truncate text-[10px] text-zinc-500" title={image.alt ?? productName}>
              {image.alt ?? productName}
            </p>
            <div className="mt-1 flex justify-end">
              <DeleteImageButton imageId={image.id} />
            </div>
          </li>
        ))}
      </ul>

      {preview ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={preview.alt ?? productName}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink/85 p-6"
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            aria-label="Tutup gambar"
            className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-2xl text-white transition-colors hover:border-primary hover:text-primary"
          >
            ×
          </button>
          <div
            className="relative aspect-4/5 max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-lg bg-surface"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={preview.url}
              alt={preview.alt ?? productName}
              fill
              unoptimized
              sizes="(min-width: 768px) 60vw, 100vw"
              className="object-contain"
            />
          </div>
          <p className="mt-3 text-sm text-white">{preview.alt ?? productName}</p>
        </div>
      ) : null}
    </>
  );
}
