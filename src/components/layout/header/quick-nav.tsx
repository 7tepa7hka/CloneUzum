import Link from "next/link";
import type { CategoryNode } from "@/lib/data/categories";

interface QuickNavProps {
  categories: CategoryNode[];
}

/**
 * Третий ряд хедера (п.5.1.1) — быстрый доступ к топ-категориям без
 * открытия мега-меню. На мобильных скрыт (там своя нижняя навигация,
 * см. mobile-nav), поэтому обёрнут в hidden lg:block на уровне header.tsx.
 */
export function QuickNav({ categories }: QuickNavProps) {
  return (
    <div className="border-b border-[var(--color-ink-100)] bg-white">
      <nav className="container-page scrollbar-hidden flex h-10 items-center gap-6 overflow-x-auto">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/catalog/${category.slug}`}
            className="shrink-0 whitespace-nowrap text-[13px] text-[var(--color-ink-600)] transition-colors hover:text-[var(--color-brand-500)]"
          >
            {category.name}
          </Link>
        ))}
        <Link
          href="/promotions"
          className="shrink-0 whitespace-nowrap text-[13px] font-medium text-[var(--color-danger-500)]"
        >
          Акции
        </Link>
      </nav>
    </div>
  );
}
