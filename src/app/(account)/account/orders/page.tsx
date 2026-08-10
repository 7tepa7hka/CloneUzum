import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Package } from "lucide-react";
import { auth } from "@/auth";
import { getUserOrders } from "@/lib/data/orders";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Мои заказы" };

export default async function OrdersPage() {
  const session = await auth();
  const orders = await getUserOrders(session!.user.id);

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <Package className="size-10 text-[var(--color-ink-300)]" />
        <h2 className="text-base font-semibold text-[var(--color-ink-900)]">У вас пока нет заказов</h2>
        <Button asChild size="sm">
          <Link href="/catalog/all">Перейти в каталог</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Мои заказы</h1>
      <div className="flex flex-col gap-3">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/account/orders/${order.id}`}
            className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4 transition-colors hover:border-[var(--color-ink-200)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[13px] font-semibold text-[var(--color-ink-900)]">{order.orderNumber}</p>
                <p className="text-[12px] text-[var(--color-ink-500)]">
                  {new Date(order.createdAt).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            <div className="flex items-center gap-2">
              {order.items.slice(0, 4).map((item) => (
                <div key={item.id} className="relative size-12 shrink-0 overflow-hidden rounded-[var(--radius-xs)] bg-[var(--color-ink-50)]">
                  {item.product.images[0] && <Image src={item.product.images[0]!.url} alt="" fill sizes="48px" className="object-cover" />}
                </div>
              ))}
              {order.items.length > 4 && (
                <span className="flex size-12 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--color-ink-50)] text-[11px] text-[var(--color-ink-500)]">
                  +{order.items.length - 4}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--color-ink-100)] pt-3 text-[13px]">
              <span className="text-[var(--color-ink-500)]">{order.items.length} товар(ов)</span>
              <span className="font-bold text-[var(--color-ink-900)]">{formatPrice(order.total)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
