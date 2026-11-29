"use server";

import { getDb } from "@/lib/db";
import type { CartItem } from "@/lib/cart";
import { requireCustomer } from "@/lib/session";
import { getCartForCustomer } from "@/server/queries/cart";
import { addItemToCart } from "@/server/services/cart";

const MAX_QUANTITY = 99;

function clampQuantity(quantity: number): number {
  return Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)));
}

export async function addToCartAction(variantId: string, quantity: number): Promise<CartItem[]> {
  const session = await requireCustomer();

  await addItemToCart(session.userId, variantId, quantity);

  return getCartForCustomer(session.userId);
}

export async function updateCartItemAction(
  variantId: string,
  quantity: number,
): Promise<CartItem[]> {
  const session = await requireCustomer();
  const db = getDb();
  const cart = await db.cart.findUnique({
    where: { userId: session.userId },
    select: { id: true },
  });

  if (!cart) {
    return getCartForCustomer(session.userId);
  }

  await db.cartItem.updateMany({
    where: { cartId: cart.id, variantId },
    data: { quantity: clampQuantity(quantity) },
  });

  return getCartForCustomer(session.userId);
}

export async function removeCartItemAction(variantId: string): Promise<CartItem[]> {
  const session = await requireCustomer();
  const db = getDb();
  const cart = await db.cart.findUnique({
    where: { userId: session.userId },
    select: { id: true },
  });

  if (cart) {
    await db.cartItem.deleteMany({ where: { cartId: cart.id, variantId } });
  }

  return getCartForCustomer(session.userId);
}

export async function clearCartAction(): Promise<void> {
  const session = await requireCustomer();
  const db = getDb();

  await db.cart.deleteMany({ where: { userId: session.userId } });
}
