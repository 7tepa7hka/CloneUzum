import { create } from "zustand";

/**
 * Источник правды по содержимому корзины — в БД (авторизован) или Redis
 * (гость), см. п.5.4. Этот store — только "зеркало" для мгновенного UI:
 * счётчик в хедере, открытие мини-корзины после добавления, без ожидания
 * round-trip к серверу. Реальные мутации идут через Server Actions
 * (src/actions/cart.actions.ts, добавляется в фазе Каталог/Корзина),
 * которые затем синхронизируют этот store через hydrate().
 */
interface CartSummaryItem {
  variantId: string;
  quantity: number;
}

interface CartState {
  items: CartSummaryItem[];
  isMiniCartOpen: boolean;
  itemCount: () => number;
  hydrate: (items: CartSummaryItem[]) => void;
  setMiniCartOpen: (open: boolean) => void;
  optimisticAdd: (variantId: string, quantity: number) => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isMiniCartOpen: false,

  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

  hydrate: (items) => set({ items }),

  setMiniCartOpen: (open) => set({ isMiniCartOpen: open }),

  optimisticAdd: (variantId, quantity) =>
    set((state) => {
      const existing = state.items.find((i) => i.variantId === variantId);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.variantId === variantId ? { ...i, quantity: i.quantity + quantity } : i
          ),
        };
      }
      return { items: [...state.items, { variantId, quantity }] };
    }),
}));
