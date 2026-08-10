import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CatalogPaginationProps {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
}

function getPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set([1, 2, total - 1, total, current - 1, current, current + 1]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const result: (number | "ellipsis")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) result.push("ellipsis");
    result.push(p);
    prev = p;
  }
  return result;
}

export function CatalogPagination({ currentPage, totalPages, buildHref }: CatalogPaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Пагинация">
      <Link
        href={buildHref(Math.max(1, currentPage - 1))}
        aria-disabled={currentPage === 1}
        className={cn(
          "flex size-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] text-[var(--color-ink-600)]",
          currentPage === 1 ? "pointer-events-none opacity-40" : "hover:bg-[var(--color-ink-50)]"
        )}
      >
        <ChevronLeft className="size-4" />
      </Link>

      {pages.map((p, i) =>
        p === "ellipsis" ? (
          <span key={`e-${i}`} className="flex size-9 items-center justify-center text-[var(--color-ink-400)]">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={buildHref(p)}
            className={cn(
              "flex size-9 items-center justify-center rounded-[var(--radius-sm)] text-[13px] font-medium",
              p === currentPage
                ? "bg-[var(--color-brand-500)] text-white"
                : "border border-[var(--color-ink-200)] text-[var(--color-ink-700)] hover:bg-[var(--color-ink-50)]"
            )}
          >
            {p}
          </Link>
        )
      )}

      <Link
        href={buildHref(Math.min(totalPages, currentPage + 1))}
        aria-disabled={currentPage === totalPages}
        className={cn(
          "flex size-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] text-[var(--color-ink-600)]",
          currentPage === totalPages ? "pointer-events-none opacity-40" : "hover:bg-[var(--color-ink-50)]"
        )}
      >
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
