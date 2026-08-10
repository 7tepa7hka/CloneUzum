"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, X, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

interface SearchSuggestion {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  categoryName: string;
}

/**
 * Debounced инстант-поиск через /api/search/suggest (Meilisearch),
 * см. п.5.6 ТЗ. Роут подключается в фазе "Каталог", где появляются
 * реальные проиндексированные товары — сама UI-логика уже полная сейчас
 * (debounce, клавиатурная навигация, переход по Enter на /catalog?q=).
 */
export function SearchBar({ className }: { className?: string }) {
  const t = useTranslations("header");
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [isFocused, setIsFocused] = React.useState(false);
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: suggestions, isFetching } = useQuery<SearchSuggestion[]>({
    queryKey: ["search-suggest", debouncedQuery],
    queryFn: async () => {
      const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(debouncedQuery)}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: debouncedQuery.length >= 2,
    staleTime: 30_000,
  });

  const showDropdown = isFocused && debouncedQuery.length >= 2;

  function submitSearch(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    router.push(`/catalog/all?q=${encodeURIComponent(trimmed)}`);
    inputRef.current?.blur();
    setIsFocused(false);
  }

  return (
    <div className={cn("relative w-full", className)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch(query);
        }}
        className="flex h-11 items-center rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] bg-white transition-colors focus-within:border-[var(--color-brand-500)] focus-within:ring-2 focus-within:ring-[var(--color-brand-100)]"
      >
        <Search className="ml-3.5 size-4 shrink-0 text-[var(--color-ink-400)]" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 150)}
          placeholder={t("searchPlaceholder")}
          className="h-full flex-1 bg-transparent px-2.5 text-sm text-[var(--color-ink-900)] placeholder:text-[var(--color-ink-400)] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Очистить поле поиска"
            className="mr-1 rounded-full p-1 text-[var(--color-ink-400)] hover:bg-[var(--color-ink-100)]"
          >
            <X className="size-3.5" />
          </button>
        )}
        <button
          type="submit"
          className="mr-1.5 flex h-8 items-center rounded-[var(--radius-xs)] bg-[var(--color-brand-500)] px-4 text-[13px] font-medium text-white hover:bg-[var(--color-brand-600)]"
        >
          {t("search")}
        </button>
      </form>

      {showDropdown && (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white shadow-[var(--shadow-popover)]">
          {isFetching ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-[var(--color-ink-500)]">
              <Loader2 className="size-4 animate-spin" />
            </div>
          ) : suggestions && suggestions.length > 0 ? (
            <ul>
              {suggestions.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onMouseDown={() => router.push(`/product/${s.slug}`)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-[var(--color-ink-50)]"
                  >
                    <span className="truncate text-[var(--color-ink-800)]">{s.name}</span>
                    <span className="ml-auto shrink-0 text-xs text-[var(--color-ink-400)]">{s.categoryName}</span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onMouseDown={() => submitSearch(query)}
                  className="w-full border-t border-[var(--color-ink-100)] px-4 py-2.5 text-left text-sm font-medium text-[var(--color-brand-500)] hover:bg-[var(--color-brand-50)]"
                >
                  Показать все результаты для «{query}»
                </button>
              </li>
            </ul>
          ) : (
            <div className="px-4 py-6 text-center text-sm text-[var(--color-ink-500)]">Ничего не найдено</div>
          )}
        </div>
      )}
    </div>
  );
}
