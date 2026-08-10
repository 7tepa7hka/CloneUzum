import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";
import { pickLocaleText } from "@/lib/i18n-json";

export async function getStaticPageBySlug(slug: string, locale: Locale) {
  const page = await prisma.staticPage.findUnique({ where: { slug } });
  if (!page) return null;

  const title = page.title as Record<string, string>;
  const content = page.content as Record<string, string>;

  return {
    title: title[locale] ?? title.ru ?? slug,
    content: content[locale] ?? content.ru ?? "",
    metaTitle: page.metaTitle,
    metaDescription: page.metaDescription,
  };
}

export async function getFaqCategories(locale: Locale) {
  const categories = await prisma.faqCategory.findMany({
    orderBy: { position: "asc" },
    include: { items: { where: { isActive: true }, orderBy: { position: "asc" } } },
  });

  return categories.map((category) => ({
    id: category.id,
    name: pickLocaleText(category.name, locale),
    items: category.items.map((item) => ({
      id: item.id,
      question: pickLocaleText(item.question, locale),
      answer: pickLocaleText(item.answer, locale),
    })),
  }));
}
