"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { X } from "lucide-react";
import { FilterSection } from "@/components/ui/filter-section";
import { FilterCheckbox } from "@/components/ui/filter-checkbox";
import { RatingStars } from "@/components/ui/rating-stars";
import { formatPrice } from "@/lib/utils";
import type { CategoryNode } from "@/lib/data/categories";

interface BrandOption {
  id: string;
  name: string;
  slug: string;
}

interface FiltersSidebarProps {
  subcategories: CategoryNode[];
  brands: BrandOption[];
  priceRange: { min: number; max: number };
}

const RATING_OPTIONS = [4, 3, 2] as const;

/**
 * Единый паттерн для всех фильтров: состояние живёт в URL (searchParams),
 * не в useState. Это даёт бесплатно: shareable-ссылки с фильтрами,
 * работу кнопки "назад" браузера, и SSR первого рендера без "мигания"
 * пустого списка до гидратации (п.5.3 — важное требование к каталогу).
 */
export function FiltersSidebar({ subcategories, brands, priceRange }: FiltersSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedBrands = new Set(searchParams.get("brands")?.split(",").filter(Boolean) ?? []);
  const selectedRating = searchParams.get("rating") ? Number(searchParams.get("rating")) : null;
  const [minPrice, setMinPrice] = React.useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = React.useState(searchParams.get("maxPrice") ?? "");

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    params.delete("page"); // любое изменение фильтра сбрасывает пагинацию
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function toggleBrand(slug: string) {
    const next = new Set(selectedBrands);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    updateParams({ brands: next.size ? Array.from(next).join(",") : null });
  }

  function applyPriceFilter() {
    updateParams({ minPrice: minPrice || null, maxPrice: maxPrice || null });
  }

  const hasActiveFilters = selectedBrands.size > 0 || selectedRating !== null || searchParams.get("minPrice") || searchParams.get("maxPrice");

  return (
    <aside className="w-full lg:w-[260px] lg:shrink-0">
      <div className="flex items-center justify-between pb-2">
        <h2 className="text-sm font-bold text-[var(--color-ink-900)]">Фильтры</h2>
        {hasActiveFilters && (
          <Link href={pathname} className="flex items-center gap-1 text-xs text-[var(--color-brand-500)] hover:underline">
            <X className="size-3" /> Сбросить
          </Link>
        )}
      </div>

      {subcategories.length > 0 && (
        <FilterSection title="Подкатегории">
          <ul className="flex flex-col">
            {subcategories.map((sub) => (
              <li key={sub.id}>
                <Link
                  href={`${pathname}/${sub.slug}`}
                  className="block py-1.5 text-[13px] text-[var(--color-ink-700)] hover:text-[var(--color-brand-500)]"
                >
                  {sub.name}
                </Link>
              </li>
            ))}
          </ul>
        </FilterSection>
      )}

      {priceRange.max > 0 && (
        <FilterSection title="Цена, сўм">
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder={formatPrice(priceRange.min).replace(" сўм", "")}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              onBlur={applyPriceFilter}
              onKeyDown={(e) => e.key === "Enter" && applyPriceFilter()}
              className="h-8 w-full rounded-[var(--radius-xs)] border border-[var(--color-ink-200)] px-2 text-[12px] focus:border-[var(--color-brand-500)] focus:outline-none"
            />
            <span className="text-[var(--color-ink-400)]">—</span>
            <input
              type="number"
              placeholder={formatPrice(priceRange.max).replace(" сўм", "")}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              onBlur={applyPriceFilter}
              onKeyDown={(e) => e.key === "Enter" && applyPriceFilter()}
              className="h-8 w-full rounded-[var(--radius-xs)] border border-[var(--color-ink-200)] px-2 text-[12px] focus:border-[var(--color-brand-500)] focus:outline-none"
            />
          </div>
        </FilterSection>
      )}

      {brands.length > 0 && (
        <FilterSection title="Бренд">
          <div className="max-h-[220px] overflow-y-auto">
            {brands.map((brand) => (
              <FilterCheckbox
                key={brand.id}
                label={brand.name}
                checked={selectedBrands.has(brand.slug)}
                onCheckedChange={() => toggleBrand(brand.slug)}
              />
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection title="Рейтинг">
        <div className="flex flex-col gap-1.5">
          {RATING_OPTIONS.map((rating) => (
            <button
              key={rating}
              onClick={() => updateParams({ rating: selectedRating === rating ? null : String(rating) })}
              className={`flex items-center gap-1.5 rounded-[var(--radius-xs)] px-1.5 py-1 text-left text-[13px] transition-colors ${
                selectedRating === rating ? "bg-[var(--color-brand-50)] text-[var(--color-brand-600)]" : "text-[var(--color-ink-700)] hover:bg-[var(--color-ink-50)]"
              }`}
            >
              <RatingStars rating={rating} />
              <span>и выше</span>
            </button>
          ))}
        </div>
      </FilterSection>
    </aside>
  );
}
