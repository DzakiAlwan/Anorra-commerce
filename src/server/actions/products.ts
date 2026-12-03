"use server";

import { z } from "zod";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { slugify } from "@/lib/slug";
import { variantInputSchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type ProductFormState = {
  error?: string;
} | null;

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(3, "Nama produk minimal 3 karakter").max(120),
  categoryId: z.string().min(1, "Kategori wajib dipilih"),
  description: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().max(2000, "Deskripsi maksimal 2000 karakter").optional(),
  ),
  price: z.coerce.number().int().min(0, "Harga minimal 0"),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
});

const variantRowSchema = variantInputSchema.extend({
  id: z.string().optional(),
});

function parseVariants(formData: FormData): z.infer<typeof variantRowSchema>[] | { error: string } {
  const raw = formData.get("variants");

  let parsed: unknown = [];

  try {
    parsed = raw ? JSON.parse(String(raw)) : [];
  } catch {
    return { error: "Data varian tidak valid." };
  }

  const result = z.array(variantRowSchema).safeParse(parsed);

  if (!result.success) {
    return { error: `Varian: ${result.error.issues[0].message}` };
  }

  return result.data;
}

export async function upsertProductAction(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const result = productSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    categoryId: formData.get("categoryId"),
    description: formData.get("description"),
    price: formData.get("price"),
    status: formData.get("status"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const variants = parseVariants(formData);

  if ("error" in variants) {
    return { error: variants.error };
  }

  const slug = slugify(result.data.name);

  if (slug.length === 0) {
    return { error: "Nama produk harus mengandung huruf atau angka." };
  }

  const db = getDb();
  const productId = result.data.id;

  try {
    const existing = await db.product.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (existing && existing.id !== productId) {
      return { error: "Nama produk menghasilkan slug yang sudah dipakai produk lain." };
    }

    if (productId) {
      const current = await db.product.findUnique({
        where: { id: productId },
        select: { id: true },
      });

      if (!current) {
        return { error: "Produk tidak ditemukan." };
      }

      const variantIds = variants.flatMap((variant) => (variant.id ? [variant.id] : []));

      if (variantIds.length > 0) {
        const owned = await db.variant.findMany({
          where: { id: { in: variantIds }, productId },
          select: { id: true },
        });

        if (owned.length !== variantIds.length) {
          return { error: "Sebagian varian tidak milik produk ini." };
        }
      }
    }

    const seenCombinations = new Set<string>();

    for (const variant of variants) {
      const key = `${variant.color.trim().toLowerCase()}|${variant.size.trim().toLowerCase()}`;

      if (seenCombinations.has(key)) {
        return { error: `Kombinasi varian ${variant.color}/${variant.size} duplikat.` };
      }

      seenCombinations.add(key);
    }

    if (variants.length > 0) {
      const skuRows = await db.variant.findMany({
        where: { sku: { in: variants.map((variant) => variant.sku) } },
        select: { id: true, sku: true },
      });

      for (const variant of variants) {
        const conflict = skuRows.find(
          (row) => row.sku === variant.sku && row.id !== variant.id,
        );

        if (conflict) {
          return { error: `SKU ${variant.sku} sudah dipakai varian lain.` };
        }
      }
    }

    await db.$transaction(async (tx) => {
      const data = {
        name: result.data.name,
        slug,
        categoryId: result.data.categoryId,
        description: result.data.description,
        price: result.data.price,
        status: result.data.status,
      };

      if (productId) {
        await tx.product.update({ where: { id: productId }, data });

        for (const variant of variants) {
          const variantData = {
            size: variant.size,
            color: variant.color,
            sku: variant.sku,
            priceOverride: variant.priceOverride ?? null,
            stock: variant.stock,
          };

          if (variant.id) {
            await tx.variant.update({ where: { id: variant.id }, data: variantData });
          } else {
            await tx.variant.create({ data: { ...variantData, productId } });
          }
        }
      } else {
        await tx.product.create({
          data: {
            ...data,
            variants: {
              create: variants.map((variant) => ({
                size: variant.size,
                color: variant.color,
                sku: variant.sku,
                priceOverride: variant.priceOverride ?? null,
                stock: variant.stock,
              })),
            },
          },
        });
      }
    });
  } catch (error) {
    console.error("upsertProductAction gagal:", error);
    return { error: "Produk gagal disimpan. Coba lagi." };
  }

  revalidatePath("/admin/produk");
  revalidatePath(`/admin/produk/${slug}`);
  revalidatePath(`/admin/produk/${slug}/gambar`);
  revalidatePath("/produk");
  revalidatePath(`/produk/${slug}`);
  redirect(`/admin/produk/${slug}`);
}
