import { getDb } from "@/lib/db";
import type { CartItem } from "@/lib/cart";

export async function getCartForCustomer(userId: string): Promise<CartItem[]> {
  const db = getDb();

  const cart = await db.cart.findUnique({
    where: { userId },
    select: {
      items: {
        orderBy: { id: "asc" },
        select: {
          quantity: true,
          variant: {
            select: {
              id: true,
              productId: true,
              size: true,
              color: true,
              priceOverride: true,
              product: {
                select: {
                  name: true,
                  slug: true,
                  price: true,
                  images: {
                    orderBy: { position: "asc" },
                    take: 1,
                    select: { url: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return (cart?.items ?? []).map(({ quantity, variant }) => ({
    variantId: variant.id,
    productId: variant.productId,
    slug: variant.product.slug,
    name: variant.product.name,
    size: variant.size,
    color: variant.color,
    price: variant.priceOverride ?? variant.product.price,
    imageUrl: variant.product.images[0]?.url ?? null,
    quantity,
  }));
}
