"use client";

import Link from "next/link";
import { Heart, ShoppingCart, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCartStore } from "@/stores/cart-store";
import { useFavoritesStore } from "@/stores/favorites-store";
import { cn } from "@/lib/utils";

interface HeaderActionsProps {
  isAuthenticated: boolean;
  userName: string | null;
}

function IconLink({ href, icon, label, count }: { href: string; icon: React.ReactNode; label: string; count: number }) {
  return (
    <Link
      href={href}
      className="relative flex h-11 w-11 flex-col items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-ink-700)] transition-colors hover:bg-[var(--color-ink-100)]"
      aria-label={label}
    >
      {icon}
      {count > 0 && (
        <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-danger-500)] px-1 text-[10px] font-semibold leading-none text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

export function HeaderActions({ isAuthenticated, userName }: HeaderActionsProps) {
  const t = useTranslations("header");
  const cartCount = useCartStore((s) => s.itemCount());
  const favoritesCount = useFavoritesStore((s) => s.count());

  return (
    <div className="flex items-center gap-1">
      <IconLink href="/favorites" icon={<Heart className="size-5" />} label={t("favorites")} count={favoritesCount} />
      <IconLink href="/cart" icon={<ShoppingCart className="size-5" />} label={t("cart")} count={cartCount} />

      <Link
        href={isAuthenticated ? "/account" : "/login"}
        className={cn(
          "flex h-11 items-center gap-2 rounded-[var(--radius-sm)] px-2.5 text-sm font-medium text-[var(--color-ink-700)] transition-colors hover:bg-[var(--color-ink-100)]"
        )}
      >
        <User className="size-5" />
        <span className="hidden max-w-[110px] truncate lg:inline">
          {isAuthenticated ? userName ?? t("profile") : t("login")}
        </span>
      </Link>
    </div>
  );
}
