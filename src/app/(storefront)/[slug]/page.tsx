import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStaticPageBySlug } from "@/lib/data/content";
import { sanitizeHtml } from "@/lib/sanitize";
import { DEFAULT_LOCALE } from "@/i18n/config";

interface StaticPageProps {
  params: Promise<{ slug: string }>;
}

// Единственные slug'и, которые эта страница обслуживает — все остальные
// динамические сегменты (несуществующие товары/категории уже перехвачены
// собственными роутами) корректно улетают в notFound().
const KNOWN_STATIC_SLUGS = new Set([
  "about",
  "contacts",
  "privacy-policy",
  "terms-of-use",
  "delivery-info",
  "how-to-order",
  "payment-methods",
  "returns",
  "seller-terms",
  "seller-support",
  "vacancies",
  "help",
]);

export async function generateMetadata({ params }: StaticPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!KNOWN_STATIC_SLUGS.has(slug)) return {};

  const page = await getStaticPageBySlug(slug, DEFAULT_LOCALE);
  if (!page) return {};

  return { title: page.metaTitle ?? page.title, description: page.metaDescription ?? undefined };
}

export default async function StaticContentPage({ params }: StaticPageProps) {
  const { slug } = await params;
  if (!KNOWN_STATIC_SLUGS.has(slug)) notFound();

  const page = await getStaticPageBySlug(slug, DEFAULT_LOCALE);
  if (!page) notFound();

  return (
    <div className="container-page py-10">
      <article className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-2xl font-bold text-[var(--color-ink-900)]">{page.title}</h1>
        <div
          className="prose-content text-[15px] leading-relaxed text-[var(--color-ink-700)] [&_a]:text-[var(--color-brand-500)] [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[var(--color-ink-900)] [&_li]:ml-4 [&_li]:list-disc [&_p]:mb-3"
          // Контент приходит из WYSIWYG-редактора админки и обязательно
          // санитизируется перед вставкой — см. src/lib/sanitize.ts.
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.content) }}
        />
      </article>
    </div>
  );
}
