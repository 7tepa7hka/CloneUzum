export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white">
      <div className="aspect-square w-full animate-pulse bg-[var(--color-ink-100)]" />
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="h-3.5 w-full animate-pulse rounded bg-[var(--color-ink-100)]" />
        <div className="h-3.5 w-2/3 animate-pulse rounded bg-[var(--color-ink-100)]" />
        <div className="mt-auto h-5 w-1/2 animate-pulse rounded bg-[var(--color-ink-100)]" />
        <div className="h-9 w-full animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-ink-100)]" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
