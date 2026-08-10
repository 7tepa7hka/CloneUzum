"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { submitReview } from "@/actions/reviews.actions";
import { cn } from "@/lib/utils";

interface ReviewFormProps {
  productId: string;
  productSlug: string;
  isAuthenticated: boolean;
}

export function ReviewForm({ productId, productSlug, isAuthenticated }: ReviewFormProps) {
  const router = useRouter();
  const [rating, setRating] = React.useState(0);
  const [hoverRating, setHoverRating] = React.useState(0);
  const [comment, setComment] = React.useState("");
  const [pros, setPros] = React.useState("");
  const [cons, setCons] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  if (!isAuthenticated) {
    return (
      <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-ink-200)] p-5 text-center text-[13px] text-[var(--color-ink-500)]">
        <button onClick={() => router.push("/login")} className="font-medium text-[var(--color-brand-500)] hover:underline">
          Войдите
        </button>
        , чтобы оставить отзыв о товаре
      </div>
    );
  }

  if (!isOpen) {
    return (
      <Button variant="outline" onClick={() => setIsOpen(true)}>
        Написать отзыв
      </Button>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Поставьте оценку от 1 до 5 звёзд");
      return;
    }

    startTransition(async () => {
      const result = await submitReview({
        productId,
        productSlug,
        rating,
        comment: comment || undefined,
        pros: pros || undefined,
        cons: cons || undefined,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Спасибо! Отзыв отправлен на модерацию.");
      setIsOpen(false);
      setRating(0);
      setComment("");
      setPros("");
      setCons("");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
      <div>
        <p id="rating-label" className="mb-1.5 text-[13px] font-medium text-[var(--color-ink-700)]">Ваша оценка</p>
        <div role="radiogroup" aria-labelledby="rating-label" className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={rating === star}
              onMouseEnter={() => setHoverRating(star)}
              onClick={() => setRating(star)}
              aria-label={`${star} звёзд`}
            >
              <Star
                className={cn(
                  "size-7 transition-colors",
                  star <= (hoverRating || rating)
                    ? "fill-[var(--color-warning-500)] text-[var(--color-warning-500)]"
                    : "fill-[var(--color-ink-100)] text-[var(--color-ink-100)]"
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <label htmlFor="review-comment" className="sr-only">Комментарий к отзыву</label>
      <textarea
        id="review-comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Поделитесь впечатлением о товаре..."
        rows={3}
        maxLength={2000}
        className="resize-none rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] p-2.5 text-sm focus:border-[var(--color-brand-500)] focus:outline-none"
      />

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <label htmlFor="review-pros" className="sr-only">Достоинства</label>
        <input
          id="review-pros"
          value={pros}
          onChange={(e) => setPros(e.target.value)}
          placeholder="Достоинства"
          maxLength={500}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] px-2.5 text-sm focus:border-[var(--color-brand-500)] focus:outline-none"
        />
        <label htmlFor="review-cons" className="sr-only">Недостатки</label>
        <input
          id="review-cons"
          value={cons}
          onChange={(e) => setCons(e.target.value)}
          placeholder="Недостатки"
          maxLength={500}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] px-2.5 text-sm focus:border-[var(--color-brand-500)] focus:outline-none"
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Отправка..." : "Отправить отзыв"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
          Отмена
        </Button>
      </div>
    </form>
  );
}
