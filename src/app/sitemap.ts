import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const STATIC_PAGES = ["", "/catalog/all", "/become-seller", "/about", "/contacts", "/faq", "/delivery-info"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://bozor.uz";

  const [categories, products] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    // Sitemap ограничен последними 5000 товарами — для более крупного каталога
    // здесь потребуется sitemap index с несколькими файлами (стандартный лимит
    // поисковиков — 50 000 URL на файл, но держим с запасом для скорости генерации).
    prisma.product.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true }, take: 5000, orderBy: { updatedAt: "desc" } }),
  ]);

  return [
    ...STATIC_PAGES.map((path) => ({ url: `${baseUrl}${path}`, changeFrequency: "daily" as const, priority: path === "" ? 1 : 0.7 })),
    ...categories.map((c) => ({ url: `${baseUrl}/catalog/${c.slug}`, lastModified: c.updatedAt, changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${baseUrl}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
