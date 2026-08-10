import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const starSize = size === "sm" ? "size-3.5" : "size-[18px]";
  return (
    <div className="flex items-center" aria-label={`Рейтинг ${rating.toFixed(1)} из 5`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i + 1 <= Math.round(rating);
        return (
          <Star
            key={i}
            className={cn(starSize, filled ? "fill-[var(--color-warning-500)] text-[var(--color-warning-500)]" : "fill-[var(--color-ink-100)] text-[var(--color-ink-100)]")}
          />
        );
      })}
    </div>
  );
}
