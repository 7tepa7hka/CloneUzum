import type { Metadata } from "next";
import { getFaqCategories } from "@/lib/data/content";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { FaqAccordion } from "@/components/content/faq-accordion";

export const metadata: Metadata = { title: "Вопросы и ответы" };

export default async function FaqPage() {
  const categories = await getFaqCategories(DEFAULT_LOCALE);

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold text-[var(--color-ink-900)]">Вопросы и ответы</h1>
        {categories.length > 0 ? (
          <FaqAccordion categories={categories} />
        ) : (
          <p className="text-sm text-[var(--color-ink-500)]">Раздел пока пуст.</p>
        )}
      </div>
    </div>
  );
}
