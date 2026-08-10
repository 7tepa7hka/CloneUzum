import Link from "next/link";
import {
  Smartphone,
  WashingMachine,
  Shirt,
  Sofa,
  Sparkles,
  Baby,
  Dumbbell,
  Car,
  Package,
  type LucideIcon,
} from "lucide-react";
import type { CategoryNode } from "@/lib/data/categories";

const ICON_MAP: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  "washing-machine": WashingMachine,
  shirt: Shirt,
  sofa: Sofa,
  sparkles: Sparkles,
  baby: Baby,
  dumbbell: Dumbbell,
  car: Car,
};

export function CategoryGrid({ categories }: { categories: CategoryNode[] }) {
  return (
    <section className="py-6">
      <h2 className="mb-3 text-lg font-bold text-[var(--color-ink-900)]">Категории</h2>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-8">
        {categories.map((category) => {
          const IconComponent = (category.icon ? ICON_MAP[category.icon] : undefined) ?? Package;

          return (
            <Link
              key={category.id}
              href={`/catalog/${category.slug}`}
              className="group flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white p-3 text-center transition-colors hover:border-[var(--color-brand-200)] hover:bg-[var(--color-brand-50)]"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-500)] transition-colors group-hover:bg-[var(--color-brand-100)]">
                <IconComponent className="size-5" />
              </span>
              <span className="line-clamp-2 text-[11.5px] leading-tight text-[var(--color-ink-700)]">{category.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
