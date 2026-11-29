import { CartProvider } from "@/components/cart/cart-provider";
import { getCustomerSession } from "@/lib/session";
import { getCartForCustomer } from "@/server/queries/cart";
import { BackToTop } from "@/components/layout/back-to-top";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const session = await getCustomerSession().catch(() => null);
  const cartItems = session ? await getCartForCustomer(session.userId).catch(() => []) : [];

  return (
    <CartProvider key={session?.userId ?? "guest"} initialItems={cartItems}>
      <SiteHeader user={session} />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
      <BackToTop />
    </CartProvider>
  );
}
