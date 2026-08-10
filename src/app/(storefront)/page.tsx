import type { Metadata } from "next";
import { getBanners } from "@/lib/data/banners";
import { getFeaturedCategories } from "@/lib/data/categories";
import { getPopularProducts, getNewProducts, getLowPriceGuaranteeProducts } from "@/lib/data/products";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { HeroBanner } from "@/components/home/hero-banner";
import { CategoryGrid } from "@/components/home/category-grid";
import { ProductCarousel } from "@/components/product/product-carousel";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Bozor — маркетплейс товаров в Узбекистане",
};

export const revalidate = 300; // ISR: главная не обязана быть 100% real-time (п.13 — SEO/производительность)

export default async function HomePage() {
  const [heroBanners, categories, popularProducts, newProducts, lowPriceProducts] = await Promise.all([
    getBanners("HOME_MAIN"),
    getFeaturedCategories(DEFAULT_LOCALE),
    getPopularProducts(12),
    getNewProducts(12),
    getLowPriceGuaranteeProducts(12),
  ]);

  return (
    <div className="container-page">
      <div className="pt-4">
        <HeroBanner banners={heroBanners} />
      </div>

      <CategoryGrid categories={categories} />
      <Separator />

      <ProductCarousel title="Хиты продаж" products={popularProducts} seeAllHref="/catalog/all?sort=popular" />
      <Separator />

      <ProductCarousel title="Гарантия низкой цены" products={lowPriceProducts} seeAllHref="/catalog/all?lowPrice=1" accent="danger" />
      <Separator />

      <ProductCarousel title="Новинки" products={newProducts} seeAllHref="/catalog/all?sort=new" />
    </div>
  );
}
