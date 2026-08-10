"use client";

import * as React from "react";
import { SlidersHorizontal } from "lucide-react";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";
import { FiltersSidebar } from "./filters-sidebar";
import type { CategoryNode } from "@/lib/data/categories";

interface MobileFiltersSheetProps {
  subcategories: CategoryNode[];
  brands: Array<{ id: string; name: string; slug: string }>;
  priceRange: { min: number; max: number };
  activeCount: number;
}

export function MobileFiltersSheet({ subcategories, brands, priceRange, activeCount }: MobileFiltersSheetProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="relative flex h-9 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] px-3 text-[13px] font-medium text-[var(--color-ink-800)] lg:hidden">
          <SlidersHorizontal className="size-3.5" />
          Фильтры
          {activeCount > 0 && (
            <span className="flex size-4 items-center justify-center rounded-full bg-[var(--color-brand-500)] text-[10px] text-white">
              {activeCount}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" title="Фильтры" className="p-4">
        <FiltersSidebar subcategories={subcategories} brands={brands} priceRange={priceRange} />
      </SheetContent>
    </Sheet>
  );
}
