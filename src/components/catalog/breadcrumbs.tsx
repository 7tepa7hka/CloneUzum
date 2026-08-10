import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface Crumb {
  name: string;
  slug: string;
}

export function CatalogBreadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const path = crumbs.map((c) => c.slug);

  return (
    <nav aria-label="Хлебные крошки" className="flex items-center gap-1.5 overflow-x-auto py-3 text-[13px] text-[var(--color-ink-500)]">
      <Link href="/" className="shrink-0 hover:text-[var(--color-brand-500)]">
        Главная
      </Link>
      <ChevronRight className="size-3 shrink-0" />
      <Link href="/catalog/all" className="shrink-0 hover:text-[var(--color-brand-500)]">
        Каталог
      </Link>
      {crumbs.map((crumb, i) => (
        <span key={crumb.slug} className="flex shrink-0 items-center gap-1.5">
          <ChevronRight className="size-3" />
          {i === crumbs.length - 1 ? (
            <span className="font-medium text-[var(--color-ink-800)]">{crumb.name}</span>
          ) : (
            <Link href={`/catalog/${path.slice(0, i + 1).join("/")}`} className="hover:text-[var(--color-brand-500)]">
              {crumb.name}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
