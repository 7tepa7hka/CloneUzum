import type { Metadata } from "next";
import Link from "next/link";
import { Users, Store, PackageCheck, Clock, ShoppingBag, Wallet } from "lucide-react";
import { getAdminDashboardStats } from "@/lib/data/admin";
import { StatCard } from "@/components/seller/stat-card";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Админ-панель" };

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  return (
    <div>
      <h1 className="mb-5 text-xl font-bold text-[var(--color-ink-900)]">Обзор платформы</h1>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Покупателей" value={stats.totalUsers.toLocaleString("ru-RU")} icon={Users} />
        <StatCard label="Активных продавцов" value={String(stats.totalSellers)} icon={Store} accent="success" />
        <StatCard label="Всего заказов" value={stats.totalOrders.toLocaleString("ru-RU")} icon={ShoppingBag} />
        <StatCard label="Выручка платформы" value={formatPrice(stats.totalRevenue)} icon={Wallet} />
        <StatCard label="Товаров на модерации" value={String(stats.pendingProducts)} icon={PackageCheck} accent="warning" />
        <StatCard label="Заявок продавцов" value={String(stats.pendingSellers)} icon={Clock} accent="warning" />
      </div>

      {(stats.pendingProducts > 0 || stats.pendingSellers > 0) && (
        <div className="mt-5 flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-warning-500)]/30 bg-[var(--color-warning-50)] p-4">
          <p className="text-[13px] font-medium text-[var(--color-warning-500)]">Требуется ваше внимание:</p>
          <div className="flex flex-wrap gap-2">
            {stats.pendingProducts > 0 && (
              <Link href="/admin/moderation/products" className="rounded-[var(--radius-sm)] bg-white px-3 py-1.5 text-[12px] font-medium text-[var(--color-ink-800)] hover:bg-[var(--color-ink-50)]">
                {stats.pendingProducts} товаров на модерации →
              </Link>
            )}
            {stats.pendingSellers > 0 && (
              <Link href="/admin/moderation/sellers" className="rounded-[var(--radius-sm)] bg-white px-3 py-1.5 text-[12px] font-medium text-[var(--color-ink-800)] hover:bg-[var(--color-ink-50)]">
                {stats.pendingSellers} заявок продавцов →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
