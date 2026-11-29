"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { getStorageStatus, uploadProductImageFile } from "@/lib/supabase-storage";
import { productImageSchema } from "@/lib/validation";

export type UploadImageState = {
  status: "idle" | "success" | "error";
  message: string;
};

const MAX_FILES = 5;

export async function uploadProductImageAction(
  _prevState: UploadImageState,
  formData: FormData,
): Promise<UploadImageState> {
  await requireAdmin();

  if (process.env.NODE_ENV === "production") {
    return { status: "error", message: "Upload gambar dinonaktifkan di produksi." };
  }

  const slug = formData.get("slug");
  if (typeof slug !== "string" || slug.length === 0) {
    return { status: "error", message: "Produk tidak valid." };
  }

  const entries = [...formData.getAll("files"), ...formData.getAll("file")];
  const files = entries.filter((entry): entry is File => entry instanceof File && entry.size > 0);
  const alts = formData.getAll("alt").filter((entry): entry is string => typeof entry === "string");

  if (files.length === 0) {
    return { status: "error", message: "Pilih minimal satu gambar." };
  }

  if (files.length > MAX_FILES) {
    return { status: "error", message: `Maksimal ${MAX_FILES} gambar sekali unggah.` };
  }

  const parsedFiles = files.map((file, index) =>
    productImageSchema.safeParse({ file, alt: alts[index] }),
  );
  const invalid = parsedFiles.find((result) => !result.success);

  if (invalid && !invalid.success) {
    return {
      status: "error",
      message: invalid.error.issues[0]?.message ?? "Input gambar tidak valid.",
    };
  }

  const storageStatus = getStorageStatus();
  if (!storageStatus.ready) {
    return { status: "error", message: storageStatus.reason ?? "Storage belum siap." };
  }

  const db = getDb();
  const product = await db.product.findUnique({
    where: { slug },
    select: { id: true, name: true, slug: true },
  });

  if (!product) {
    return { status: "error", message: "Produk tidak ditemukan." };
  }

  try {
    let position = await db.productImage.count({ where: { productId: product.id } });

    for (const result of parsedFiles) {
      if (!result.success) continue;

      const url = await uploadProductImageFile({
        productId: product.id,
        file: result.data.file,
      });

      await db.productImage.create({
        data: {
          productId: product.id,
          url,
          alt:
            result.data.alt && result.data.alt.length > 0 ? result.data.alt : product.name,
          position,
        },
      });

      position += 1;
    }

    revalidatePath("/produk");
    revalidatePath(`/produk/${product.slug}`);
    revalidatePath(`/admin/produk/${product.slug}`);

    return {
      status: "success",
      message: `${files.length} gambar berhasil diunggah.`,
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Gagal mengunggah gambar.",
    };
  }
}

export async function deleteProductImageAction(imageId: string): Promise<void> {
  await requireAdmin();

  const db = getDb();
  const image = await db.productImage.findUnique({
    where: { id: imageId },
    select: { id: true, product: { select: { slug: true } } },
  });

  if (!image) {
    return;
  }

  await db.productImage.delete({ where: { id: image.id } });

  revalidatePath("/produk");
  revalidatePath(`/produk/${image.product.slug}`);
  revalidatePath(`/admin/produk/${image.product.slug}`);
}
