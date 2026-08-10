import type { Metadata } from "next";
import Link from "next/link";
import { Package, PackageCheck, Clock, Wallet, Plus } from "lucide-react";
import { auth } from "@/auth";
import { getSellerProfileByUserId, getSellerDashboardStats } from "@/lib/data/seller";
import { StatCard } from "@/components/seller/stat-card";
import { RevenueChart } from "@/components/seller/revenue-chart";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Дашборд продавца" };

export default async function SellerDashboardPage() {
  const session = await auth();
  const profile = await getSellerProfileByUserId(session!.user.id);
  if (!profile) return null;

  const stats = await getSellerDashboardStats(profile.id);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[var(--color-ink-900)]">Дашборд</h1>
        <Button asChild size="sm">
          <Link href="/seller/products/new">
            <Plus className="size-4" /> Добавить товар
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Товаров всего" value={String(stats.totalProducts)} icon={Package} />
        <StatCard label="Опубликовано" value={String(stats.activeProducts)} icon={PackageCheck} accent="success" />
        <StatCard label="Новых заказов" value={String(stats.pendingOrders)} icon={Clock} accent="warning" />
        <StatCard label="Выручка (всего)" value={formatPrice(stats.totalRevenue)} icon={Wallet} />
      </div>

      <div className="mt-5 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white p-4">
        <h2 className="mb-3 text-[14px] font-bold text-[var(--color-ink-900)]">Выручка за 30 дней</h2>
        <RevenueChart data={stats.chartData} />
      </div>
    </div>
  );
}
