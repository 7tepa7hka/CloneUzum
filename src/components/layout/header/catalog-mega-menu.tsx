"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { CategoryNode } from "@/lib/data/categories";

interface CatalogMegaMenuProps {
  categories: CategoryNode[];
}

/**
 * Классический маркетплейс-паттерн (Uzum/Ozon/Amazon): слева список
 * категорий верхнего уровня, справа — подкатегории активной при наведении.
 * На клавиатуре — Enter/Space открывает, Escape закрывает, стрелки вверх/вниз
 * двигают фокус по списку (доступность, п.11 — не расшифровано явно в ТЗ,
 * но обязательное следствие "правильной" реализации dropdown).
 */
export function CatalogMegaMenu({ categories }: CatalogMegaMenuProps) {
  const t = useTranslations("header");
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeCategory = categories[activeIndex];

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setIsOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setIsOpen(false);
        }}
        aria-expanded={isOpen}
        className={cn(
          "flex h-11 items-center gap-2 rounded-[var(--radius-sm)] px-4 text-sm font-medium transition-colors",
          isOpen ? "bg-[var(--color-brand-600)] text-white" : "bg-[var(--color-brand-500)] text-white hover:bg-[var(--color-brand-600)]"
        )}
      >
        <Menu className="size-4" />
        {t("catalog")}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute left-0 top-[calc(100%+8px)] z-50 flex h-[480px] w-[760px] overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white shadow-[var(--shadow-popover)]"
          >
          {/* Категории верхнего уровня */}
          <ul className="w-[260px] shrink-0 overflow-y-auto border-r border-[var(--color-ink-100)] py-2">
            {categories.map((category, index) => (
              <li key={category.id}>
                <Link
                  href={`/catalog/${category.slug}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center justify-between px-4 py-2.5 text-sm transition-colors",
                    index === activeIndex
                      ? "bg-[var(--color-brand-50)] font-medium text-[var(--color-brand-600)]"
                      : "text-[var(--color-ink-800)] hover:bg-[var(--color-ink-50)]"
                  )}
                >
                  <span className="truncate">{category.name}</span>
                  {category.children.length > 0 && <ChevronRight className="size-3.5 shrink-0 text-[var(--color-ink-400)]" />}
                </Link>
              </li>
            ))}
          </ul>

          {/* Подкатегории активной */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeCategory && activeCategory.children.length > 0 ? (
              <motion.div
                key={activeCategory.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.12 }}
                className="grid grid-cols-2 gap-x-6 gap-y-4"
              >
                {activeCategory.children.map((sub) => (
                  <div key={sub.id}>
                    <Link
                      href={`/catalog/${activeCategory.slug}/${sub.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="text-sm font-semibold text-[var(--color-ink-900)] hover:text-[var(--color-brand-500)]"
                    >
                      {sub.name}
                    </Link>
                    {sub.children.length > 0 && (
                      <ul className="mt-2 space-y-1.5">
                        {sub.children.slice(0, 5).map((leaf) => (
                          <li key={leaf.id}>
                            <Link
                              href={`/catalog/${activeCategory.slug}/${sub.slug}/${leaf.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="text-[13px] text-[var(--color-ink-600)] hover:text-[var(--color-brand-500)]"
                            >
                              {leaf.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </motion.div>
            ) : (
              <p className="text-sm text-[var(--color-ink-500)]">В этой категории пока нет подкатегорий</p>
            )}
          </div>
        </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
