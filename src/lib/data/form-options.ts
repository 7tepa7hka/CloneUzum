import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";
import { pickLocaleText } from "@/lib/i18n-json";

export async function getCategoryOptions(locale: Locale) {
  const categories = await prisma.category.findMany({ where: { isActive: true }, orderBy: { position: "asc" } });
  return categories.map((c) => ({
    id: c.id,
    name: pickLocaleText(c.name, locale),
    parentId: c.parentId,
  }));
}

export async function getBrandOptions() {
  const brands = await prisma.brand.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  return brands.map((b) => ({ id: b.id, name: b.name }));
}
