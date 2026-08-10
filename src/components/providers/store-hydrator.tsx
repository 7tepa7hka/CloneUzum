"use client";

import { useEffect } from "react";
import { useFavoritesStore } from "@/stores/favorites-store";
import { useCartStore } from "@/stores/cart-store";

interface StoreHydratorProps {
  favoriteProductIds: string[];
  cartItems: Array<{ variantId: string; quantity: number }>;
}

/**
 * Zustand-сторы избранного/корзины существуют только для мгновенного UI
 * (счётчики в хедере, состояние сердечка) — источник правды всегда в БД.
 * Этот компонент не рендерит ничего, только один раз при монтировании
 * синхронизирует сторы с тем, что сервер отдал в текущем запросе, чтобы
 * после обновления страницы состояние не "сбрасывалось" визуально.
 */
export function StoreHydrator({ favoriteProductIds, cartItems }: StoreHydratorProps) {
  const hydrateFavorites = useFavoritesStore((s) => s.hydrate);
  const hydrateCart = useCartStore((s) => s.hydrate);

  useEffect(() => {
    hydrateFavorites(favoriteProductIds);
    hydrateCart(cartItems);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favoriteProductIds.join(","), JSON.stringify(cartItems)]);

  return null;
}
