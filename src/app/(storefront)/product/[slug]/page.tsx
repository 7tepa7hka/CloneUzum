import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { auth } from "@/auth";
import type { Locale } from "@/i18n/config";
import { ProductGallery } from "@/components/product/gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductTabs } from "@/components/product/product-tabs";
import { SellerCard } from "@/components/product/seller-card";
import { ProductCarousel } from "@/components/product/product-carousel";
import { CatalogBreadcrumbs } from "@/components/catalog/breadcrumbs";
import { RatingStars } from "@/components/ui/rating-stars";
import { Badge } from "@/components/ui/badge";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Товар не найден" };

  const mainImageUrl = product.images[0]?.url;

  return {
    title: product.name,
    description: product.shortDescription ?? product.description?.slice(0, 160),
    openGraph: {
      title: product.name,
      images: mainImageUrl ? [mainImageUrl] : [],
    },
  };
}

function localize(json: unknown, locale: Locale): string {
  if (typeof json === "string") return json;
  if (json && typeof json === "object") {
    const record = json as Record<string, string>;
    return record[locale] ?? record.ru ?? Object.values(record)[0] ?? "";
  }
  return "";
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, locale, session] = await Promise.all([getProductBySlug(slug), getLocale(), auth()]);

  if (!product) notFound();

  const relatedProducts = await getRelatedProducts(product.id, product.categoryId, 12);

  const breadcrumbs = [
    ...(product.category.parent?.parent ? [{ name: localize(product.category.parent.parent.name, locale as Locale), slug: product.category.parent.parent.slug }] : []),
    ...(product.category.parent ? [{ name: localize(product.category.parent.name, locale as Locale), slug: product.category.parent.slug }] : []),
    { name: localize(product.category.name, locale as Locale), slug: product.category.slug },
    { name: product.name, slug: product.slug },
  ];

  const variantOptions = product.variants.map((v) => ({
    id: v.id,
    sku: v.sku,
    price: Number(v.price),
    compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
    installmentPrice: v.installmentPrice ? Number(v.installmentPrice) : null,
    installmentMonths: v.installmentMonths,
    stock: v.stock,
    attributes: (v.attributes as Record<string, string> | null) ?? null,
  }));

  const defaultVariant = variantOptions.find((v) => v.stock > 0) ?? variantOptions[0];

  const specs = product.attributes.map((pa) => ({
    label: localize(pa.attribute.name, locale as Locale),
    value: typeof pa.value === "string" ? pa.value : JSON.stringify(pa.value),
  }));

  const reviews = product.reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    pros: r.pros,
    cons: r.cons,
    images: r.images,
    isVerifiedPurchase: r.isVerifiedPurchase,
    helpfulCount: r.helpfulCount,
    sellerReply: r.sellerReply,
    createdAt: r.createdAt,
    user: { name: r.user.name, avatar: r.user.avatar },
  }));

  // JSON-LD structured data — влияет на отображение в поисковой выдаче
  // (цена/рейтинг/наличие прямо в сниппете Google), п.13 ТЗ.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.map((i) => i.url),
    description: product.shortDescription,
    brand: product.brand?.name,
    offers: {
      "@type": "Offer",
      priceCurrency: "UZS",
      price: defaultVariant?.price,
      availability: (defaultVariant?.stock ?? 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    aggregateRating:
      product.reviewCount > 0
        ? { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount }
        : undefined,
  };

  return (
    <div className="container-page pb-16">
      {/* JSON.stringify не экранирует "<" — название/описание товара задаёт
          продавец, и строка вида "</script><script>...</script>" в имени
          товара разорвала бы этот тег и выполнилась бы как код. Экранируем
          "<" в unicode-форму, это не меняет валидность JSON, но лишает
          браузер повода закрыть тег раньше времени. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <CatalogBreadcrumbs crumbs={breadcrumbs} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_420px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr]">
          <ProductGallery images={product.images} productName={product.name} />

          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {product.isOriginal && <Badge variant="original">Оригинал</Badge>}
              {product.isNew && <Badge variant="new">Новинка</Badge>}
              {product.hasLowPriceGuarantee && <Badge variant="lowPrice">Гарантия низкой цены</Badge>}
            </div>

            <h1 className="text-xl font-bold leading-snug text-[var(--color-ink-900)] md:text-2xl">{product.name}</h1>

            <div className="mt-2 flex items-center gap-3 text-[13px]">
              {product.reviewCount > 0 && (
                <a href="#reviews" className="flex items-center gap-1.5 hover:opacity-80">
                  <RatingStars rating={product.rating} />
                  <span className="font-medium text-[var(--color-ink-800)]">{product.rating.toFixed(1)}</span>
                  <span className="text-[var(--color-ink-400)]">({product.reviewCount})</span>
                </a>
              )}
              <span className="text-[var(--color-ink-400)]">Код товара: {product.id.slice(-8).toUpperCase()}</span>
            </div>

            <div className="mt-6">
              {defaultVariant && (
                <PurchasePanel productId={product.id} variants={variantOptions} initialVariantId={defaultVariant.id} />
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:pt-0">
          <SellerCard id={product.seller.id} companyName={product.seller.companyName} companyLogo={product.seller.companyLogo} rating={product.seller.rating} />
        </div>
      </div>

      <div id="reviews">
        <ProductTabs
          description={product.description}
          specs={specs}
          reviews={reviews}
          rating={product.rating}
          reviewCount={product.reviewCount}
          productId={product.id}
          productSlug={product.slug}
          isAuthenticated={!!session?.user}
        />
      </div>

      <ProductCarousel title="Похожие товары" products={relatedProducts} />
    </div>
  );
}
