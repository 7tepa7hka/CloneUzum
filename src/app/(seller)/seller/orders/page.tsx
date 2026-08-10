import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { auth } from "@/auth";
import { getSellerProfileByUserId, getSellerOrderItems } from "@/lib/data/seller";
import { OrderItemStatusSelect } from "@/components/seller/order-item-status-select";
import { CatalogPagination } from "@/components/catalog/pagination";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Заказы" };

interface SellerOrdersPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function SellerOrdersPage({ searchParams }: SellerOrdersPageProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const session = await auth();
  const profile = await getSellerProfileByUserId(session!.user.id);
  if (!profile) return null;

  const { items, totalPages } = await getSellerOrderItems(profile.id, page);

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Заказы</h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-ink-200)] bg-white py-16 text-center">
          <ShoppingBag className="size-8 text-[var(--color-ink-300)]" />
          <p className="text-sm text-[var(--color-ink-500)]">Заказов пока нет</p>
        </div>
      ) : (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 border-b border-[var(--color-ink-100)] p-3.5 last:border-none">
              <div className="relative size-12 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-ink-50)]">
                {item.product.images[0] && <Image src={item.product.images[0]!.url} alt="" fill sizes="48px" className="object-cover" />}
              </div>

              <div className="min-w-0 flex-1">
                <Link href={`/product/${item.product.slug}`} className="truncate text-[13px] font-medium text-[var(--color-ink-900)] hover:text-[var(--color-brand-500)]">
                  {item.name}
                </Link>
                <p className="text-[12px] text-[var(--color-ink-500)]">
                  Заказ {item.order.orderNumber} · {item.order.user.name ?? item.order.user.phone} · {item.quantity} шт.
                </p>
              </div>

              <span className="hidden w-28 shrink-0 text-[13px] font-semibold text-[var(--color-ink-900)] sm:block">{formatPrice(item.total)}</span>

              <div className="w-40 shrink-0 text-right">
                <OrderItemStatusSelect orderItemId={item.id} status={item.status} />
              </div>
            </div>
          ))}
        </div>
      )}

      <CatalogPagination currentPage={page} totalPages={totalPages} buildHref={(p) => `/seller/orders?page=${p}`} />
    </div>
  );
}
