import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CategoryManager } from "@/components/admin/category-manager";
import { pickLocaleText } from "@/lib/i18n-json";

export const metadata: Metadata = { title: "Категории" };

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ orderBy: { position: "asc" } });

  const items = categories.map((c) => {
    return {
      id: c.id,
      nameRu: pickLocaleText(c.name, "ru"),
      nameUz: pickLocaleText(c.name, "uz"),
      nameEn: pickLocaleText(c.name, "en"),
      slug: c.slug,
      parentId: c.parentId,
      isFeatured: c.isFeatured,
    };
  });

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Категории</h1>
      <CategoryManager initialCategories={items} />
    </div>
  );
}
