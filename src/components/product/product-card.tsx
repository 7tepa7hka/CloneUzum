import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";
import { FavoriteButton } from "@/components/product/favorite-button";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { formatPrice, calculateDiscountPercent } from "@/lib/utils";
import type { ProductCardData } from "@/types/product";

export function ProductCard({ product }: { product: ProductCardData }) {
  const discount = calculateDiscountPercent(product.price, product.compareAtPrice);

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white transition-shadow duration-150 hover:shadow-[var(--shadow-card-hover)]">
      {/* FavoriteButton — вне Link намеренно: кнопка внутри <a> невалидна
          семантически (nested interactive content), а preventDefault внутри
          не решает проблему доступности для скринридеров. */}
      <FavoriteButton productId={product.id} className="absolute right-2 top-2 z-10" />

      <Link href={`/product/${product.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-square w-full overflow-hidden bg-[var(--color-ink-50)]">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 220px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-[var(--color-ink-400)]">Нет фото</div>
          )}

          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {discount && <Badge variant="discount">-{discount}%</Badge>}
            {!discount && product.isNew && <Badge variant="new">Новинка</Badge>}
            {!discount && !product.isNew && product.hasLowPriceGuarantee && <Badge variant="lowPrice">Гарантия цены</Badge>}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-3">
          {product.isOriginal && (
            <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--color-info-500)]">
              <span className="flex size-3.5 items-center justify-center rounded-full bg-[var(--color-info-500)] text-[8px] text-white">✓</span>
              Оригинал
            </span>
          )}

          <h3 className="line-clamp-2 min-h-[36px] text-[13px] leading-tight text-[var(--color-ink-800)]">{product.name}</h3>

          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-bold text-[var(--color-ink-900)]">{formatPrice(product.price)}</span>
          </div>
          {product.compareAtPrice && (
            <span className="-mt-1 text-xs text-[var(--color-ink-400)] line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
          {product.installmentPrice && product.installmentMonths && (
            <span className="text-[11px] text-[var(--color-ink-500)]">
              или {formatPrice(product.installmentPrice)} × {product.installmentMonths} мес
            </span>
          )}

          {product.reviewCount > 0 && (
            <div className="flex items-center gap-1.5">
              <RatingStars rating={product.rating} />
              <span className="text-[11px] text-[var(--color-ink-500)]">{product.reviewCount}</span>
            </div>
          )}

          <div className="mt-auto" />
        </div>
      </Link>

      {product.defaultVariantId && (
        <div className="px-3 pb-3">
          <AddToCartButton variantId={product.defaultVariantId} inStock={product.stock > 0} />
        </div>
      )}
    </div>
  );
}
