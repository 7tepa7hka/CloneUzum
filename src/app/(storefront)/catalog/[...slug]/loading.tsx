import { ProductGridSkeleton } from "@/components/product/product-card-skeleton";

export default function CatalogLoading() {
  return (
    <div className="container-page">
      <div className="h-5 w-64 animate-pulse rounded bg-[var(--color-ink-100)]" />
      <div className="mb-4 mt-4 h-7 w-48 animate-pulse rounded bg-[var(--color-ink-100)]" />
      <div className="flex gap-6">
        <div className="hidden w-[260px] shrink-0 lg:block">
          <div className="h-64 animate-pulse rounded-[var(--radius-md)] bg-[var(--color-ink-100)]" />
        </div>
        <div className="flex-1">
          <ProductGridSkeleton count={12} />
        </div>
      </div>
    </div>
  );
}
