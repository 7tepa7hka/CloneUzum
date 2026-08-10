import { create } from "zustand";

interface FavoritesState {
  productIds: Set<string>;
  hydrate: (ids: string[]) => void;
  toggle: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  count: () => number;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  productIds: new Set(),

  hydrate: (ids) => set({ productIds: new Set(ids) }),

  toggle: (productId) =>
    set((state) => {
      const next = new Set(state.productIds);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return { productIds: next };
    }),

  isFavorite: (productId) => get().productIds.has(productId),
  count: () => get().productIds.size,
}));
