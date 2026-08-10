import { MeiliSearch } from "meilisearch";

export const meilisearch = new MeiliSearch({
  host: process.env.MEILISEARCH_HOST ?? "http://localhost:7700",
  apiKey: process.env.MEILISEARCH_MASTER_KEY,
});

export const SEARCH_INDEXES = {
  products: "products",
  categories: "categories",
} as const;

/** Документ товара в поисковом индексе (денормализован для быстрого поиска). */
export interface ProductSearchDocument {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryName: string;
  categorySlug: string;
  brandName: string | null;
  sellerName: string;
  price: number;
  compareAtPrice: number | null;
  rating: number;
  reviewCount: number;
  image: string | null;
  isNew: boolean;
  hasLowPriceGuarantee: boolean;
  status: string;
  createdAtTimestamp: number;
}

/**
 * Идемпотентная настройка индекса: атрибуты для поиска/фильтрации/сортировки.
 * Вызывается один раз при деплое (scripts/reindex-search.ts) — безопасно
 * запускать повторно.
 */
export async function configureProductsIndex() {
  const index = meilisearch.index(SEARCH_INDEXES.products);

  await index.updateSearchableAttributes([
    "name",
    "description",
    "categoryName",
    "brandName",
    "sellerName",
  ]);

  await index.updateFilterableAttributes([
    "categorySlug",
    "brandName",
    "price",
    "rating",
    "status",
    "isNew",
    "hasLowPriceGuarantee",
  ]);

  await index.updateSortableAttributes(["price", "rating", "createdAtTimestamp"]);

  // Товары должны быть видны в поиске только когда опубликованы
  await index.updateFilterableAttributes(["status"]);

  return index;
}

export function getProductsIndex() {
  return meilisearch.index<ProductSearchDocument>(SEARCH_INDEXES.products);
}
