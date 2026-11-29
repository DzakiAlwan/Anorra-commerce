"use client";

import { useTransition } from "react";
import { deleteProductImageAction } from "@/server/actions/product-images";

export function DeleteImageButton({ imageId }: { imageId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm("Hapus gambar ini dari produk?")) {
          return;
        }

        startTransition(async () => {
          await deleteProductImageAction(imageId);
        });
      }}
      className="inline-flex items-center rounded-full border border-primary px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white disabled:opacity-50"
    >
      {pending ? "Menghapus..." : "Hapus"}
    </button>
  );
}
