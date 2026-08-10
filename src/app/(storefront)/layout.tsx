import { auth } from "@/auth";
import { Header } from "@/components/layout/header/header";
import { Footer } from "@/components/layout/footer";
import { MobileBottomNav } from "@/components/layout/mobile-nav/mobile-bottom-nav";
import { StoreHydrator } from "@/components/providers/store-hydrator";
import { getUserFavoriteIds } from "@/lib/data/favorites";
import { getCartWithDetails } from "@/lib/data/cart";

/**
 * Chrome витрины (Header/Footer/MobileNav) намеренно живёт здесь, а не в
 * корневом layout — группы (auth)/(seller)/admin имеют собственный,
 * совершенно другой chrome (страница логина — без мега-меню, кабинет
 * продавца и админка — с боковым сайдбаром вместо публичного хедера).
 */
export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const [favoriteIds, cart] = await Promise.all([
    session?.user ? getUserFavoriteIds(session.user.id) : Promise.resolve([]),
    getCartWithDetails(),
  ]);
  const cartItems = cart.groups.flatMap((g) => g.items.map((i) => ({ variantId: i.variant.id, quantity: i.quantity })));

  return (
    <>
      <StoreHydrator favoriteProductIds={favoriteIds} cartItems={cartItems} />
      <Header />
      <main className="min-h-[60vh] pb-14 lg:pb-0">{children}</main>
      <Footer />
      <MobileBottomNav isAuthenticated={!!session?.user} />
    </>
  );
}
