import Link from "next/link";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { CartSummary } from "@/lib/data/cart";

export function CartSummaryPanel({ summary }: { summary: CartSummary }) {
  const freeDeliveryProgress = summary.freeDeliveryRemaining === 0 ? 100 : Math.min(100, (summary.subtotal / (summary.subtotal + summary.freeDeliveryRemaining)) * 100);

  return (
    <div className="sticky top-24 flex flex-col gap-4 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
      {summary.freeDeliveryRemaining > 0 ? (
        <div className="flex flex-col gap-1.5">
          <p className="flex items-center gap-1.5 text-[12px] text-[var(--color-ink-600)]">
            <Truck className="size-3.5 text-[var(--color-brand-500)]" />
            Добавьте товаров на {formatPrice(summary.freeDeliveryRemaining)} для бесплатной доставки
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-ink-100)]">
            <div className="h-full rounded-full bg-[var(--color-brand-500)] transition-all" style={{ width: `${freeDeliveryProgress}%` }} />
          </div>
        </div>
      ) : (
        <p className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--color-success-600)]">
          <Truck className="size-3.5" /> Бесплатная доставка
        </p>
      )}

      <div className="flex flex-col gap-2 text-[13px]">
        <div className="flex justify-between text-[var(--color-ink-600)]">
          <span>Товары ({summary.itemCount})</span>
          <span>{formatPrice(summary.subtotal)}</span>
        </div>
        <div className="flex justify-between text-[var(--color-ink-600)]">
          <span>Доставка</span>
          <span>{summary.deliveryFee === 0 ? "Бесплатно" : formatPrice(summary.deliveryFee)}</span>
        </div>
      </div>

      <div className="flex justify-between border-t border-[var(--color-ink-100)] pt-3 text-[15px] font-bold text-[var(--color-ink-900)]">
        <span>Итого</span>
        <span>{formatPrice(summary.total)}</span>
      </div>

      <Button asChild size="lg" disabled={summary.itemCount === 0}>
        <Link href="/checkout">Оформить заказ</Link>
      </Button>
    </div>
  );
}
