"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { toast } from "sonner";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { formatPrice } from "@/lib/utils";
import { updateCartItemQuantity, removeCartItem, addToCart } from "@/actions/cart.actions";
import type { CartItemDetail } from "@/lib/data/cart";

export function CartItemRow({ item }: { item: CartItemDetail }) {
  const [quantity, setQuantity] = React.useState(item.quantity);
  const [isRemoved, setIsRemoved] = React.useState(false);
  const [, startTransition] = React.useTransition();

  function handleQuantityChange(next: number) {
    setQuantity(next);
    startTransition(async () => {
      const result = await updateCartItemQuantity(item.id, next);
      if (!result.success) toast.error(result.error);
    });
  }

  function handleRemove() {
    setIsRemoved(true);
    startTransition(async () => {
      await removeCartItem(item.id);
    });

    // Undo — частое требование к корзине уровня коммерческого продукта
    // (п. UX-чеклист): 5 секунд на отмену, прежде чем удаление станет
    // окончательным на сервере (уже удалено, но добавим обратно тем же variantId).
    toast("Товар удалён из корзины", {
      duration: 5000,
      action: {
        label: "Отменить",
        onClick: () => {
          setIsRemoved(false);
          startTransition(async () => {
            const result = await addToCart(item.variant.id, quantity);
            if (!result.success) toast.error(result.error);
          });
        },
      },
    });
  }

  if (isRemoved) return null;

  return (
    <div className="flex gap-3 border-b border-[var(--color-ink-100)] py-4 last:border-none">
      <Link href={`/product/${item.product.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-ink-50)]">
        {item.product.image && <Image src={item.product.image} alt={item.product.name} fill sizes="80px" className="object-cover" />}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/product/${item.product.slug}`} className="line-clamp-2 text-[13px] text-[var(--color-ink-800)] hover:text-[var(--color-brand-500)]">
            {item.product.name}
          </Link>
          <button onClick={handleRemove} aria-label="Удалить" className="shrink-0 text-[var(--color-ink-400)] hover:text-[var(--color-danger-500)]">
            <X className="size-4" />
          </button>
        </div>

        {item.variant.attributes && (
          <p className="mt-0.5 text-[12px] text-[var(--color-ink-500)]">
            {Object.values(item.variant.attributes).join(", ")}
          </p>
        )}

        {item.priceChanged && (
          <p className="mt-1 text-[11px] text-[var(--color-warning-500)]">
            Цена изменилась: было {formatPrice(item.priceAtAdd)}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-2">
          <QuantitySelector value={quantity} max={Math.max(1, item.maxStock)} onChange={handleQuantityChange} />
          <span className="text-[14px] font-bold text-[var(--color-ink-900)]">{formatPrice(item.currentPrice * quantity)}</span>
        </div>
      </div>
    </div>
  );
}
