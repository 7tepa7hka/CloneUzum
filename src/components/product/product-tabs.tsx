import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RatingSummary } from "./rating-summary";
import { ReviewItem, type ReviewData } from "./review-item";
import { ReviewForm } from "./review-form";

interface SpecItem {
  label: string;
  value: string;
}

interface ProductTabsProps {
  description: string | null;
  specs: SpecItem[];
  reviews: ReviewData[];
  rating: number;
  reviewCount: number;
  productId: string;
  productSlug: string;
  isAuthenticated: boolean;
}

export function ProductTabs({ description, specs, reviews, rating, reviewCount, productId, productSlug, isAuthenticated }: ProductTabsProps) {
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<1 | 2 | 3 | 4 | 5, number>;
  for (const r of reviews) {
    const key = Math.round(r.rating) as 1 | 2 | 3 | 4 | 5;
    distribution[key] = (distribution[key] ?? 0) + 1;
  }

  return (
    <Tabs defaultValue="description" className="mt-8">
      <TabsList>
        <TabsTrigger value="description">Описание</TabsTrigger>
        {specs.length > 0 && <TabsTrigger value="specs">Характеристики</TabsTrigger>}
        <TabsTrigger value="reviews">Отзывы ({reviewCount})</TabsTrigger>
      </TabsList>

      <TabsContent value="description">
        {description ? (
          <p className="max-w-3xl whitespace-pre-line text-[14px] leading-relaxed text-[var(--color-ink-700)]">{description}</p>
        ) : (
          <p className="text-sm text-[var(--color-ink-400)]">Продавец пока не добавил описание.</p>
        )}
      </TabsContent>

      {specs.length > 0 && (
        <TabsContent value="specs">
          <dl className="grid max-w-2xl grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2">
            {specs.map((spec) => (
              <div key={spec.label} className="flex justify-between gap-3 border-b border-dashed border-[var(--color-ink-100)] py-1.5 text-[13px]">
                <dt className="text-[var(--color-ink-500)]">{spec.label}</dt>
                <dd className="text-right font-medium text-[var(--color-ink-800)]">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </TabsContent>
      )}

      <TabsContent value="reviews">
        <div className="max-w-3xl">
          {reviewCount > 0 && <RatingSummary rating={rating} reviewCount={reviewCount} distribution={distribution} />}

          <div className="my-5">
            <ReviewForm productId={productId} productSlug={productSlug} isAuthenticated={isAuthenticated} />
          </div>

          {reviews.length > 0 ? (
            <div>
              {reviews.map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-[var(--color-ink-400)]">
              Отзывов пока нет — станьте первым, кто оценит этот товар!
            </p>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}
