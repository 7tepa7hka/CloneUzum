"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid2x2, ShoppingCart, Heart, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useFavoritesStore } from "@/stores/favorites-store";

interface MobileBottomNavProps {
  isAuthenticated: boolean;
}

export function MobileBottomNav({ isAuthenticated }: MobileBottomNavProps) {
  const t = useTranslations("mobileNav");
  const pathname = usePathname();
  const cartCount = useCartStore((s) => s.itemCount());
  const favoritesCount = useFavoritesStore((s) => s.count());

  const items = [
    { href: "/", icon: Home, label: t("home") },
    { href: "/catalog/all", icon: Grid2x2, label: t("catalog") },
    { href: "/cart", icon: ShoppingCart, label: t("cart"), count: cartCount },
    { href: "/favorites", icon: Heart, label: t("favorites"), count: favoritesCount },
    { href: isAuthenticated ? "/account" : "/login", icon: User, label: t("profile") },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-[58px] items-stretch border-t border-[var(--color-ink-100)] bg-white lg:hidden">
      {items.map((item) => {
        const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px]",
              isActive ? "text-[var(--color-brand-500)]" : "text-[var(--color-ink-500)]"
            )}
          >
            <span className="relative">
              <Icon className="size-5" strokeWidth={isActive ? 2.4 : 2} />
              {!!item.count && (
                <span className="absolute -right-1.5 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[var(--color-danger-500)] px-0.5 text-[9px] font-semibold leading-none text-white">
                  {item.count > 9 ? "9+" : item.count}
                </span>
              )}
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
