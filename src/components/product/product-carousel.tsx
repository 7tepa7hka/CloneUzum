"use client";

import Link from "next/link";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import { ProductCard } from "@/components/product/product-card";
import type { ProductCardData } from "@/types/product";

interface ProductCarouselProps {
  title: string;
  products: ProductCardData[];
  seeAllHref?: string;
  accent?: "default" | "danger";
}

/**
 * Обёртка над Swiper — намеренно тонкая: вся "дороговизна" в самих
 * ProductCard (тени/переходы), карусель лишь управляет прокруткой.
 * Стрелки скрыты на мобильных (там — обычный свайп пальцем, п.5.2).
 */
export function ProductCarousel({ title, products, seeAllHref, accent = "default" }: ProductCarouselProps) {
  if (products.length === 0) return null;

  const navPrevId = `prev-${title.replace(/\s+/g, "-")}`;
  const navNextId = `next-${title.replace(/\s+/g, "-")}`;

  return (
    <section className="py-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className={`text-lg font-bold ${accent === "danger" ? "text-[var(--color-danger-500)]" : "text-[var(--color-ink-900)]"}`}>
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {seeAllHref && (
            <Link href={seeAllHref} className="text-[13px] font-medium text-[var(--color-brand-500)] hover:text-[var(--color-brand-600)]">
              Смотреть все
            </Link>
          )}
          <div className="hidden items-center gap-1.5 md:flex">
            <button id={navPrevId} className="flex size-7 items-center justify-center rounded-full border border-[var(--color-ink-200)] text-[var(--color-ink-600)] hover:bg-[var(--color-ink-50)]" aria-label="Назад">
              <ChevronLeft className="size-4" />
            </button>
            <button id={navNextId} className="flex size-7 items-center justify-center rounded-full border border-[var(--color-ink-200)] text-[var(--color-ink-600)] hover:bg-[var(--color-ink-50)]" aria-label="Вперёд">
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <Swiper
        modules={[Navigation]}
        navigation={{ prevEl: `#${navPrevId}`, nextEl: `#${navNextId}` }}
        spaceBetween={12}
        slidesPerView={2.3}
        breakpoints={{
          640: { slidesPerView: 3.3 },
          768: { slidesPerView: 4.3 },
          1024: { slidesPerView: 5.2 },
          1280: { slidesPerView: 6.2 },
        }}
      >
        {products.map((product) => (
          <SwiperSlide key={product.id} className="h-auto pb-1">
            <ProductCard product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
