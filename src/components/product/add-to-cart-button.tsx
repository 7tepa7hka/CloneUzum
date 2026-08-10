"use client";

import * as React from "react";
import { ShoppingCart, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { addToCart } from "@/actions/cart.actions";

interface AddToCartButtonProps {
  variantId: string;
  inStock: boolean;
  compact?: boolean;
  className?: string;
}

export function AddToCartButton({ variantId, inStock, compact, className }: AddToCartButtonProps) {
  const [isPending, startTransition] = React.useTransition();
  const [justAdded, setJustAdded] = React.useState(false);
  const optimisticAdd = useCartStore((s) => s.optimisticAdd);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock || isPending) return;

    optimisticAdd(variantId, 1);

    startTransition(async () => {
      const result = await addToCart(variantId, 1);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setJustAdded(true);
      toast.success("Товар добавлен в корзину");
      setTimeout(() => setJustAdded(false), 1500);
    });
  }

  if (!inStock) {
    return (
      <button
        disabled
        className={cn(
          "flex h-9 w-full items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink-100)] text-[13px] font-medium text-[var(--color-ink-400)]",
          className
        )}
      >
        Нет в наличии
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      aria-label={compact ? "Добавить в корзину" : undefined}
      className={cn(
        "flex h-9 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] text-[13px] font-medium transition-colors",
        justAdded
          ? "bg-[var(--color-success-50)] text-[var(--color-success-600)]"
          : "bg-[var(--color-brand-500)] text-white hover:bg-[var(--color-brand-600)]",
        compact ? "w-9 px-0" : "w-full px-3",
        className
      )}
    >
      {isPending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : justAdded ? (
        <Check className="size-4" />
      ) : (
        <ShoppingCart className="size-4" />
      )}
      {!compact && !isPending && <span>{justAdded ? "Добавлено" : "В корзину"}</span>}
    </button>
  );
}
