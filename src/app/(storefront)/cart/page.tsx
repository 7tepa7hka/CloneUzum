import type { Metadata } from "next";
import { getCartWithDetails } from "@/lib/data/cart";
import { CartItemRow } from "@/components/cart/cart-item-row";
import { CartSummaryPanel } from "@/components/cart/cart-summary";
import { EmptyCart } from "@/components/cart/empty-cart";
import { Store } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Корзина" };

export default async function CartPage() {
  const summary = await getCartWithDetails();

  if (summary.itemCount === 0) {
    return (
      <div className="container-page">
        <EmptyCart />
      </div>
    );
  }

  return (
    <div className="container-page py-6">
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Корзина</h1>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="min-w-0 flex-1">
          {summary.groups.map((group) => (
            <div key={group.sellerId} className="mb-4 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
              <div className="mb-1 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-800)]">
                  <Store className="size-4 text-[var(--color-ink-400)]" />
                  {group.sellerName}
                </div>
                <span className="text-[13px] text-[var(--color-ink-500)]">{formatPrice(group.subtotal)}</span>
              </div>
              <div>
                {group.items.map((item) => (
                  <CartItemRow key={item.id} item={item} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="w-full lg:w-[320px] lg:shrink-0">
          <CartSummaryPanel summary={summary} />
        </div>
      </div>
    </div>
  );
}
