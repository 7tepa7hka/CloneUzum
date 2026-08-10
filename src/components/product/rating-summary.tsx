import { RatingStars } from "@/components/ui/rating-stars";

interface RatingSummaryProps {
  rating: number;
  reviewCount: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export function RatingSummary({ rating, reviewCount, distribution }: RatingSummaryProps) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <div className="flex shrink-0 flex-col items-center gap-1.5">
        <span className="text-4xl font-extrabold text-[var(--color-ink-900)]">{rating.toFixed(1)}</span>
        <RatingStars rating={rating} size="md" />
        <span className="text-[13px] text-[var(--color-ink-500)]">{reviewCount} отзывов</span>
      </div>

      <div className="flex-1 space-y-1.5">
        {([5, 4, 3, 2, 1] as const).map((star) => {
          const count = distribution[star] ?? 0;
          const percent = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0;
          return (
            <div key={star} className="flex items-center gap-2 text-[12px] text-[var(--color-ink-600)]">
              <span className="w-3 text-right">{star}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--color-ink-100)]">
                <div className="h-full rounded-full bg-[var(--color-warning-500)]" style={{ width: `${percent}%` }} />
              </div>
              <span className="w-8 text-[var(--color-ink-400)]">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
