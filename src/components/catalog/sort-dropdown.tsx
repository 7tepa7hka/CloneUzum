"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import type { CatalogSort } from "@/lib/data/products";

const SORT_LABELS: Record<CatalogSort, string> = {
  popular: "По популярности",
  price_asc: "Сначала дешёвые",
  price_desc: "Сначала дорогие",
  rating: "По рейтингу",
  new: "Сначала новые",
};

export function SortDropdown() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSort = (searchParams.get("sort") as CatalogSort) || "popular";

  function setSort(sort: CatalogSort) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", sort);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex h-9 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] px-3 text-[13px] font-medium text-[var(--color-ink-800)] hover:bg-[var(--color-ink-50)]">
          <ArrowUpDown className="size-3.5 text-[var(--color-ink-400)]" />
          {SORT_LABELS[currentSort]}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[200px]">
        {(Object.keys(SORT_LABELS) as CatalogSort[]).map((sort) => (
          <DropdownMenuItem key={sort} onSelect={() => setSort(sort)} className="justify-between">
            {SORT_LABELS[sort]}
            {sort === currentSort && <span className="size-1.5 rounded-full bg-[var(--color-brand-500)]" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
