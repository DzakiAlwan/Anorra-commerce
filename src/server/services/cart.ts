import { getDb } from "@/lib/db";

const MAX_QUANTITY = 99;

export async function addItemToCart(userId: string, variantId: string, quantity: number) {
  const db = getDb();
  const variant = await db.variant.findUnique({
    where: { id: variantId },
    select: {
      productId: true,
      stock: true,
      product: { select: { status: true } },
    },
  });

  if (!variant || variant.product.status !== "ACTIVE") {
    throw new Error("Produk tidak tersedia.");
  }

  const cart = await db.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    select: { id: true },
  });

  const existing = await db.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    select: { quantity: true },
  });

  const safeQuantity = Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)));
  const nextQuantity = Math.min(
    Math.min(MAX_QUANTITY, variant.stock),
    (existing?.quantity ?? 0) + safeQuantity,
  );

  if (nextQuantity < 1) {
    throw new Error("Stok tidak tersedia.");
  }

  await db.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    create: { cartId: cart.id, variantId, productId: variant.productId, quantity: nextQuantity },
    update: { quantity: nextQuantity },
  });
}
