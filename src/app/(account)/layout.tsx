import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Header } from "@/components/layout/header/header";
import { Footer } from "@/components/layout/footer";
import { MobileBottomNav } from "@/components/layout/mobile-nav/mobile-bottom-nav";
import { AccountSidebarNav } from "@/components/account/sidebar-nav";
import { StoreHydrator } from "@/components/providers/store-hydrator";
import { getUserFavoriteIds } from "@/lib/data/favorites";
import { getCartWithDetails } from "@/lib/data/cart";

/**
 * Личный кабинет сохраняет публичный Header/Footer (в отличие от /admin и
 * /seller — это часть покупательского опыта, а не отдельный "рабочий
 * инструмент"), но добавляет свой сайдбар для внутренней навигации.
 */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/account");
  }

  const [favoriteIds, cart] = await Promise.all([getUserFavoriteIds(session.user.id), getCartWithDetails()]);
  const cartItems = cart.groups.flatMap((g) => g.items.map((i) => ({ variantId: i.variant.id, quantity: i.quantity })));

  return (
    <>
      <StoreHydrator favoriteProductIds={favoriteIds} cartItems={cartItems} />
      <Header />
      <main className="min-h-[60vh] pb-14 lg:pb-0">
        <div className="container-page flex flex-col gap-6 py-6 lg:flex-row">
          <aside className="w-full lg:w-[240px] lg:shrink-0">
            <AccountSidebarNav />
          </aside>
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </main>
      <Footer />
      <MobileBottomNav isAuthenticated />
    </>
  );
}
