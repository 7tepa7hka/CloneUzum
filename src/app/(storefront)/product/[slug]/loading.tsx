export default function ProductLoading() {
  return (
    <div className="container-page pb-16">
      <div className="h-5 w-72 animate-pulse rounded bg-[var(--color-ink-100)]" />
      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_420px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-[var(--radius-md)] bg-[var(--color-ink-100)]" />
          <div className="flex flex-col gap-3">
            <div className="h-6 w-full animate-pulse rounded bg-[var(--color-ink-100)]" />
            <div className="h-6 w-2/3 animate-pulse rounded bg-[var(--color-ink-100)]" />
            <div className="mt-4 h-9 w-40 animate-pulse rounded bg-[var(--color-ink-100)]" />
            <div className="h-24 w-full animate-pulse rounded-[var(--radius-md)] bg-[var(--color-ink-100)]" />
          </div>
        </div>
        <div className="h-40 animate-pulse rounded-[var(--radius-md)] bg-[var(--color-ink-100)]" />
      </div>
    </div>
  );
}
