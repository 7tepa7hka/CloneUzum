import type { Metadata } from "next";
import { PackageCheck } from "lucide-react";
import { getPendingProducts } from "@/lib/data/admin";
import { ProductModerationCard } from "@/components/admin/product-moderation-card";
import { CatalogPagination } from "@/components/catalog/pagination";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { pickLocaleText } from "@/lib/i18n-json";

export const metadata: Metadata = { title: "Модерация товаров" };

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function ProductModerationPage({ searchParams }: PageProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { products, total, totalPages } = await getPendingProducts(page);

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Модерация товаров ({total})</h1>

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-ink-200)] bg-white py-16 text-center">
          <PackageCheck className="size-8 text-[var(--color-ink-300)]" />
          <p className="text-sm text-[var(--color-ink-500)]">Очередь модерации пуста</p>
        </div>
      ) : (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white">
          {products.map((product) => (
            <ProductModerationCard
              key={product.id}
              id={product.id}
              name={product.name}
              slug={product.slug}
              image={product.images[0]?.url ?? null}
              sellerName={product.seller.companyName}
              categoryName={pickLocaleText(product.category.name, DEFAULT_LOCALE)}
              price={Number(product.variants[0]?.price ?? 0)}
              createdAt={product.createdAt}
            />
          ))}
        </div>
      )}

      <CatalogPagination currentPage={page} totalPages={totalPages} buildHref={(p) => `/admin/moderation/products?page=${p}`} />
    </div>
  );
}
