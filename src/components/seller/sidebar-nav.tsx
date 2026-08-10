"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingBag, Wallet, Settings, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/layout/logo";

const NAV_ITEMS = [
  { href: "/seller", label: "Дашборд", icon: LayoutDashboard },
  { href: "/seller/products", label: "Товары", icon: Package },
  { href: "/seller/orders", label: "Заказы", icon: ShoppingBag },
  { href: "/seller/finance", label: "Финансы", icon: Wallet },
  { href: "/seller/settings", label: "Настройки", icon: Settings },
];

export function SellerSidebarNav({ companyName }: { companyName: string }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--color-ink-100)] p-4">
        <Logo />
        <p className="mt-2 truncate text-[12px] text-[var(--color-ink-500)]">{companyName}</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === "/seller" ? pathname === "/seller" : pathname.startsWith(item.href);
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
      </nav>

      <div className="border-t border-[var(--color-ink-100)] p-3">
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2.5 text-[13px] font-medium text-[var(--color-danger-500)] hover:bg-[var(--color-danger-50)]"
        >
          <LogOut className="size-4" />
          Выйти
        </button>
      </div>
    </div>
  );
}
