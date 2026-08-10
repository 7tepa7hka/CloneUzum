import type { Metadata } from "next";
import Link from "next/link";
import { Plus, PackageSearch } from "lucide-react";
import { auth } from "@/auth";
import { getSellerProfileByUserId, getSellerProducts } from "@/lib/data/seller";
import { ProductListRow } from "@/components/seller/product-list-row";
import { CatalogPagination } from "@/components/catalog/pagination";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Мои товары" };

interface ProductsPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function SellerProductsPage({ searchParams }: ProductsPageProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const session = await auth();
  const profile = await getSellerProfileByUserId(session!.user.id);
  if (!profile) return null;

  const { products, totalPages } = await getSellerProducts(profile.id, page);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[var(--color-ink-900)]">Мои товары</h1>
        <Button asChild size="sm">
          <Link href="/seller/products/new">
            <Plus className="size-4" /> Добавить товар
          </Link>
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[var(--radius-md)] border border-dashed border-[var(--color-ink-200)] bg-white py-16 text-center">
          <PackageSearch className="size-8 text-[var(--color-ink-300)]" />
          <p className="text-sm text-[var(--color-ink-500)]">У вас пока нет товаров</p>
          <Button asChild size="sm">
            <Link href="/seller/products/new">Добавить первый товар</Link>
          </Button>
        </div>
      ) : (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white p-4">
          {products.map((product) => (
            <ProductListRow
              key={product.id}
              id={product.id}
              name={product.name}
              image={product.images[0]?.url ?? null}
              status={product.status}
              minPrice={Math.min(...product.variants.map((v) => Number(v.price)), 0)}
              totalStock={product.variants.reduce((sum, v) => sum + v.stock, 0)}
            />
          ))}
        </div>
      )}

      <CatalogPagination currentPage={page} totalPages={totalPages} buildHref={(p) => `/seller/products?page=${p}`} />
    </div>
  );
}
