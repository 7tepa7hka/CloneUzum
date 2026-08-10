"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Truck, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantitySelector } from "./quantity-selector";
import { FavoriteButton } from "./favorite-button";
import { formatPrice, calculateDiscountPercent, cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { addToCart } from "@/actions/cart.actions";

export interface VariantOption {
  id: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  installmentPrice: number | null;
  installmentMonths: number | null;
  stock: number;
  attributes: Record<string, string> | null;
}

interface PurchasePanelProps {
  productId: string;
  variants: VariantOption[];
  initialVariantId: string;
}

/**
 * Группирует варианты по ключам атрибутов (color/size/...) для рендера
 * свотчей. Выбор атрибута ищет вариант с точным совпадением уже выбранных
 * значений + новое — стандартная "матрица вариантов" маркетплейса.
 */
function buildAttributeGroups(variants: VariantOption[]): Record<string, string[]> {
  const groups: Record<string, Set<string>> = {};
  for (const v of variants) {
    if (!v.attributes) continue;
    for (const [key, value] of Object.entries(v.attributes)) {
      groups[key] ??= new Set();
      groups[key].add(value);
    }
  }
  return Object.fromEntries(Object.entries(groups).map(([k, set]) => [k, Array.from(set)]));
}

const ATTRIBUTE_LABELS: Record<string, string> = {
  color: "Цвет",
  size: "Размер",
  storage: "Память",
};

export function PurchasePanel({ productId, variants, initialVariantId }: PurchasePanelProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = React.useState(initialVariantId);
  const [quantity, setQuantity] = React.useState(1);
  const [isPending, startTransition] = React.useTransition();
  const optimisticAdd = useCartStore((s) => s.optimisticAdd);

  const selectedVariant = variants.find((v) => v.id === selectedId) ?? variants[0]!;
  const attributeGroups = React.useMemo(() => buildAttributeGroups(variants), [variants]);
  const hasVariantOptions = Object.keys(attributeGroups).length > 0;

  function selectAttributeValue(key: string, value: string) {
    const currentAttrs = { ...(selectedVariant.attributes ?? {}), [key]: value };
    // Ищем вариант, максимально совпадающий с новым набором атрибутов —
    // если точного совпадения нет (например, нет комбинации цвет+размер),
    // берём первый вариант с этим значением ключевого атрибута.
    const exactMatch = variants.find((v) =>
      Object.entries(currentAttrs).every(([k, val]) => v.attributes?.[k] === val)
    );
    const fallback = variants.find((v) => v.attributes?.[key] === value);
    setSelectedId((exactMatch ?? fallback ?? selectedVariant).id);
    setQuantity(1);
  }

  function handleAddToCart(redirectToCart: boolean) {
    if (selectedVariant.stock < 1) return;
    optimisticAdd(selectedVariant.id, quantity);

    startTransition(async () => {
      const result = await addToCart(selectedVariant.id, quantity);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      if (redirectToCart) {
        router.push("/cart");
      } else {
        toast.success("Товар добавлен в корзину");
      }
    });
  }

  const discount = calculateDiscountPercent(selectedVariant.price, selectedVariant.compareAtPrice);
  const inStock = selectedVariant.stock > 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Цена */}
      <div>
        <div className="flex items-baseline gap-3">
          <span className="text-[28px] font-extrabold text-[var(--color-ink-900)]">{formatPrice(selectedVariant.price)}</span>
          {discount && (
            <span className="rounded-[var(--radius-xs)] bg-[var(--color-danger-500)] px-1.5 py-0.5 text-xs font-bold text-white">
              -{discount}%
            </span>
          )}
        </div>
        {selectedVariant.compareAtPrice && (
          <span className="text-sm text-[var(--color-ink-400)] line-through">{formatPrice(selectedVariant.compareAtPrice)}</span>
        )}
        {selectedVariant.installmentPrice && selectedVariant.installmentMonths && (
          <p className="mt-1 text-[13px] text-[var(--color-ink-600)]">
            или <span className="font-semibold text-[var(--color-brand-600)]">{formatPrice(selectedVariant.installmentPrice)}</span> ×{" "}
            {selectedVariant.installmentMonths} мес. в рассрочку (Uzum Nasiya)
          </p>
        )}
      </div>

      {/* Выбор варианта */}
      {hasVariantOptions &&
        Object.entries(attributeGroups).map(([key, values]) => (
          <div key={key}>
            <p className="mb-2 text-[13px] font-medium text-[var(--color-ink-700)]">
              {ATTRIBUTE_LABELS[key] ?? key}:{" "}
              <span className="font-normal text-[var(--color-ink-500)]">{selectedVariant.attributes?.[key]}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {values.map((value) => {
                const isSelected = selectedVariant.attributes?.[key] === value;
                const isColor = key === "color";
                return (
                  <button
                    key={value}
                    onClick={() => selectAttributeValue(key, value)}
                    className={cn(
                      "flex h-9 min-w-9 items-center justify-center rounded-[var(--radius-sm)] border px-3 text-[13px] font-medium transition-colors",
                      isSelected
                        ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)] text-[var(--color-brand-600)]"
                        : "border-[var(--color-ink-200)] text-[var(--color-ink-700)] hover:border-[var(--color-ink-300)]",
                      isColor && "px-3"
                    )}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

      {/* Количество + избранное */}
      <div className="flex items-center gap-3">
        <QuantitySelector value={quantity} max={Math.max(1, selectedVariant.stock)} onChange={setQuantity} />
        <span className="text-[13px] text-[var(--color-ink-500)]">
          {inStock ? `В наличии: ${selectedVariant.stock} шт.` : "Нет в наличии"}
        </span>
      </div>

      {/* Кнопки покупки */}
      <div className="flex gap-2.5">
        <Button
          size="lg"
          variant="outline"
          className="flex-1"
          disabled={!inStock || isPending}
          onClick={() => handleAddToCart(false)}
        >
          В корзину
        </Button>
        <Button size="lg" className="flex-1" disabled={!inStock || isPending} onClick={() => handleAddToCart(true)}>
          <Zap className="size-4" /> Купить сейчас
        </Button>
        <FavoriteButton
          productId={productId}
          className="static flex size-12 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] bg-white shadow-none hover:border-[var(--color-danger-300,#f3b6bb)]"
        />
      </div>

      {/* Доверительные блоки */}
      <div className="flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-3.5 text-[13px] text-[var(--color-ink-600)]">
        <div className="flex items-center gap-2.5">
          <Truck className="size-4 shrink-0 text-[var(--color-brand-500)]" />
          Доставка курьером или в пункт выдачи — 1–3 дня
        </div>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="size-4 shrink-0 text-[var(--color-brand-500)]" />
          Оплата при получении или онлайн (Click, Payme, Uzum Bank)
        </div>
      </div>
    </div>
  );
}
