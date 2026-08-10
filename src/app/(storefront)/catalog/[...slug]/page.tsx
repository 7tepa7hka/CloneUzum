import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/data/categories";
import {
  getCatalogProducts,
  getAvailableBrandsForCategory,
  getPriceRangeForCategory,
  type CatalogSort,
} from "@/lib/data/products";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { CatalogBreadcrumbs } from "@/components/catalog/breadcrumbs";
import { FiltersSidebar } from "@/components/catalog/filters-sidebar";
import { MobileFiltersSheet } from "@/components/catalog/mobile-filters-sheet";
import { SortDropdown } from "@/components/catalog/sort-dropdown";
import { CatalogPagination } from "@/components/catalog/pagination";
import { CatalogEmptyState } from "@/components/catalog/empty-state";
import { ProductCard } from "@/components/product/product-card";

const PAGE_SIZE = 24;
const VALID_SORTS: CatalogSort[] = ["popular", "price_asc", "price_desc", "rating", "new"];

interface CatalogPageProps {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: CatalogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const leafSlug = slug[slug.length - 1];

  if (!leafSlug || leafSlug === "all") {
    return { title: "Каталог товаров" };
  }

  const category = await getCategoryBySlug(leafSlug, DEFAULT_LOCALE);
  if (!category) return { title: "Каталог" };

  return {
    title: category.name,
    description: `${category.name} — купить в Ташкенте и по всему Узбекистану с доставкой. Широкий выбор, гарантия качества.`,
  };
}

export default async function CatalogPage({ params, searchParams }: CatalogPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const leafSlug = slug[slug.length - 1];
  const isAllProducts = leafSlug === "all";

  if (!leafSlug) {
    notFound();
  }

  const category = isAllProducts ? null : await getCategoryBySlug(leafSlug, DEFAULT_LOCALE);
  if (!isAllProducts && !category) {
    notFound();
  }

  const categoryIds = category?.descendantIds;
  const page = Math.max(1, Number(sp.page) || 1);
  const sort: CatalogSort = VALID_SORTS.includes(sp.sort as CatalogSort) ? (sp.sort as CatalogSort) : "popular";
  const brandSlugs = sp.brands?.split(",").filter(Boolean);
  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;
  const minRating = sp.rating ? Number(sp.rating) : undefined;
  const query = sp.q;

  const [{ products, total, totalPages }, brands, priceRange] = await Promise.all([
    getCatalogProducts({ categoryIds, query, brandSlugs, minPrice, maxPrice, minRating, sort, page, pageSize: PAGE_SIZE }),
    getAvailableBrandsForCategory(categoryIds),
    getPriceRangeForCategory(categoryIds),
  ]);

  const basePath = `/catalog/${slug.join("/")}`;
  const activeFilterCount = (brandSlugs?.length ?? 0) + (minRating ? 1 : 0) + (minPrice || maxPrice ? 1 : 0);

  function buildPageHref(targetPage: number) {
    const params = new URLSearchParams(sp as Record<string, string>);
    params.set("page", String(targetPage));
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className="container-page">
      <CatalogBreadcrumbs crumbs={category?.breadcrumbs ?? [{ name: "Все товары", slug: "all" }]} />

      <div className="flex items-start justify-between gap-4 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--color-ink-900)] md:text-2xl">
            {query ? `Результаты по запросу «${query}»` : category?.name ?? "Все товары"}
          </h1>
          <p className="mt-1 text-[13px] text-[var(--color-ink-500)]">Найдено {total.toLocaleString("ru-RU")} товаров</p>
        </div>
      </div>

      <div className="flex flex-col gap-6 pb-16 lg:flex-row">
        <div className="hidden lg:block">
          <FiltersSidebar subcategories={category?.children ?? []} brands={brands} priceRange={priceRange} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between gap-3">
            <MobileFiltersSheet
              subcategories={category?.children ?? []}
              brands={brands}
              priceRange={priceRange}
              activeCount={activeFilterCount}
            />
            <div className="ml-auto">
              <SortDropdown />
            </div>
          </div>

          {products.length === 0 ? (
            <CatalogEmptyState resetHref={basePath} />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <CatalogPagination currentPage={page} totalPages={totalPages} buildHref={buildPageHref} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
