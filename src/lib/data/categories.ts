import { prisma } from "@/lib/prisma";
import { cached, CACHE_KEYS, CACHE_TTL } from "@/lib/redis";
import type { Locale } from "@/i18n/config";

export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  image: string | null;
  children: CategoryNode[];
}

interface RawCategory {
  id: string;
  name: Record<string, string>;
  slug: string;
  icon: string | null;
  image: string | null;
  parentId: string | null;
  position: number;
}

/**
 * Дерево категорий с TTL 1 час (п.10.1). Кэшируется как плоский список
 * (компактнее в Redis), дерево строится in-memory при каждом чтении —
 * дешевле, чем хранить вложенный JSON и терять консистентность при
 * точечных обновлениях одной категории.
 */
async function fetchFlatCategories(): Promise<RawCategory[]> {
  return cached(CACHE_KEYS.categoryTree(), CACHE_TTL.CATEGORY_TREE, async () => {
    const rows = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { position: "asc" },
      select: { id: true, name: true, slug: true, icon: true, image: true, parentId: true, position: true },
    });
    return rows as unknown as RawCategory[];
  });
}

function buildTree(flat: RawCategory[], locale: Locale, parentId: string | null = null): CategoryNode[] {
  return flat
    .filter((c) => c.parentId === parentId)
    .map((c) => ({
      id: c.id,
      name: c.name[locale] ?? c.name.ru ?? c.slug,
      slug: c.slug,
      icon: c.icon,
      image: c.image,
      children: buildTree(flat, locale, c.id),
    }));
}

export async function getCategoryTree(locale: Locale): Promise<CategoryNode[]> {
  const flat = await fetchFlatCategories();
  return buildTree(flat, locale);
}

export async function getFeaturedCategories(locale: Locale): Promise<CategoryNode[]> {
  const tree = await getCategoryTree(locale);
  return tree.slice(0, 8);
}

/** Инвалидация вызывается из admin Server Actions при любом CRUD категории. */
export async function invalidateCategoryTreeCache() {
  const { redis } = await import("@/lib/redis");
  await redis.del(CACHE_KEYS.categoryTree());
}

// -----------------------------------------------------------------------------
// Каталог: категория по slug + все id её потомков (для фильтрации товаров —
// товар в подкатегории должен находиться и при просмотре родительской).
// -----------------------------------------------------------------------------

export interface CategoryWithPath {
  id: string;
  name: string;
  slug: string;
  descendantIds: string[];
  breadcrumbs: Array<{ name: string; slug: string }>;
  children: CategoryNode[];
}

function collectDescendantIds(flat: RawCategory[], rootId: string): string[] {
  const directChildren = flat.filter((c) => c.parentId === rootId);
  return [rootId, ...directChildren.flatMap((c) => collectDescendantIds(flat, c.id))];
}

function buildBreadcrumbs(flat: RawCategory[], locale: Locale, categoryId: string): Array<{ name: string; slug: string }> {
  const category = flat.find((c) => c.id === categoryId);
  if (!category) return [];
  const name = category.name[locale] ?? category.name.ru ?? category.slug;
  const parentCrumbs = category.parentId ? buildBreadcrumbs(flat, locale, category.parentId) : [];
  return [...parentCrumbs, { name, slug: category.slug }];
}

export async function getCategoryBySlug(slug: string, locale: Locale): Promise<CategoryWithPath | null> {
  const flat = await fetchFlatCategories();
  const category = flat.find((c) => c.slug === slug);
  if (!category) return null;

  return {
    id: category.id,
    name: category.name[locale] ?? category.name.ru ?? category.slug,
    slug: category.slug,
    descendantIds: collectDescendantIds(flat, category.id),
    breadcrumbs: buildBreadcrumbs(flat, locale, category.id),
    children: buildTree(flat, locale, category.id),
  };
}
