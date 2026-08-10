"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface GalleryImage {
  id: string;
  url: string;
  alt: string | null;
}

export function ProductGallery({ images, productName }: { images: GalleryImage[]; productName: string }) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const safeImages = images.length > 0 ? images : [{ id: "placeholder", url: "", alt: null }];
  const active = safeImages[activeIndex] ?? safeImages[0]!;

  function go(delta: number) {
    setActiveIndex((i) => (i + delta + safeImages.length) % safeImages.length);
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse">
      {/* Основное изображение */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-ink-50)] lg:flex-1">
        {active.url ? (
          <Image
            src={active.url}
            alt={active.alt ?? productName}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 520px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[var(--color-ink-400)]">Нет фото</div>
        )}

        {safeImages.length > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              aria-label="Предыдущее фото"
              className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[var(--color-ink-700)] shadow-[var(--shadow-card)] hover:bg-white"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              onClick={() => go(1)}
              aria-label="Следующее фото"
              className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[var(--color-ink-700)] shadow-[var(--shadow-card)] hover:bg-white"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {/* Миниатюры */}
      {safeImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto lg:w-[84px] lg:flex-col lg:overflow-y-auto">
          {safeImages.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setActiveIndex(i)}
              className={cn(
                "relative aspect-square w-16 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border-2 transition-colors lg:w-full",
                i === activeIndex ? "border-[var(--color-brand-500)]" : "border-transparent hover:border-[var(--color-ink-200)]"
              )}
            >
              {img.url && <Image src={img.url} alt={img.alt ?? ""} fill sizes="64px" className="object-cover" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
