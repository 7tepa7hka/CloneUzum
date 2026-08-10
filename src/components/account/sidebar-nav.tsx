"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Package, MapPin, Heart, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/account", label: "Профиль", icon: User },
  { href: "/account/orders", label: "Мои заказы", icon: Package },
  { href: "/account/addresses", label: "Адреса", icon: MapPin },
  { href: "/favorites", label: "Избранное", icon: Heart },
];

export function AccountSidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const isActive = item.href === "/account" ? pathname === "/account" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2.5 text-[13px] font-medium transition-colors",
              isActive ? "bg-[var(--color-brand-50)] text-[var(--color-brand-600)]" : "text-[var(--color-ink-700)] hover:bg-[var(--color-ink-50)]"
            )}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}

      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="mt-2 flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2.5 text-[13px] font-medium text-[var(--color-danger-500)] hover:bg-[var(--color-danger-50)]"
      >
        <LogOut className="size-4" />
        Выйти
      </button>
    </nav>
  );
}
