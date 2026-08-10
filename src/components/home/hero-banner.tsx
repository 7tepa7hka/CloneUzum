"use client";

import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import type { Banner } from "@prisma/client";

export function HeroBanner({ banners }: { banners: Banner[] }) {
  if (banners.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)]">
      <Swiper
        modules={[Autoplay, Pagination]}
        autoplay={{ delay: 6000, disableOnInteraction: true }}
        pagination={{ clickable: true }}
        loop={banners.length > 1}
        className="hero-swiper"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner.id}>
            <Link href={banner.link ?? "#"} className="relative block aspect-[16/6] w-full min-h-[160px] md:aspect-[21/6]">
              <Image
                src={banner.image}
                alt={banner.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1360px"
                className="object-cover"
              />
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>

      <style>{`
        .hero-swiper .swiper-pagination-bullet {
          background: white;
          opacity: 0.5;
          width: 6px;
          height: 6px;
        }
        .hero-swiper .swiper-pagination-bullet-active {
          opacity: 1;
          width: 18px;
          border-radius: 3px;
        }
      `}</style>
    </div>
  );
}
