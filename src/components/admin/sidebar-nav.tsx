"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  PackageCheck,
  Store,
  Users,
  FolderTree,
  Tags,
  Image as ImageIcon,
  Wallet,
  Settings,
  ScrollText,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/constants/roles";
import { hasMinimumRole, ROLES } from "@/constants/roles";

const NAV_ITEMS = [
  { href: "/admin", label: "Дашборд", icon: LayoutDashboard, minRole: ROLES.MODERATOR },
  { href: "/admin/moderation/products", label: "Модерация товаров", icon: PackageCheck, minRole: ROLES.MODERATOR },
  { href: "/admin/moderation/sellers", label: "Заявки продавцов", icon: Store, minRole: ROLES.MODERATOR },
  { href: "/admin/categories", label: "Категории", icon: FolderTree, minRole: ROLES.MODERATOR },
  { href: "/admin/brands", label: "Бренды", icon: Tags, minRole: ROLES.MODERATOR },
  { href: "/admin/banners", label: "Баннеры", icon: ImageIcon, minRole: ROLES.MODERATOR },
  { href: "/admin/users", label: "Пользователи", icon: Users, minRole: ROLES.ADMIN },
  { href: "/admin/finance", label: "Финансы", icon: Wallet, minRole: ROLES.ADMIN },
  { href: "/admin/audit-log", label: "Аудит-лог", icon: ScrollText, minRole: ROLES.ADMIN },
  { href: "/admin/settings", label: "Настройки платформы", icon: Settings, minRole: ROLES.SUPER_ADMIN },
] as const;

export function AdminSidebarNav({ role }: { role: AppRole }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 p-4">
        <p className="text-[15px] font-bold text-white">Bozor Admin</p>
        <p className="mt-0.5 text-[11px] text-white/50">{role === "SUPER_ADMIN" ? "Супер-администратор" : role === "ADMIN" ? "Администратор" : "Модератор"}</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {NAV_ITEMS.filter((item) => hasMinimumRole(role, item.minRole)).map((item) => {
          const isActive = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2.5 text-[13px] font-medium transition-colors",
                isActive ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button onClick={() => signOut({ callbackUrl: "/" })} className="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2.5 text-[13px] font-medium text-white/60 hover:bg-white/5 hover:text-white">
          <LogOut className="size-4" />
          Выйти
        </button>
      </div>
    </div>
  );
}
