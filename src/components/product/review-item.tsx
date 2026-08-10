"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { ThumbsUp, BadgeCheck } from "lucide-react";
import { RatingStars } from "@/components/ui/rating-stars";
import { markReviewHelpful } from "@/actions/reviews.actions";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";

export interface ReviewData {
  id: string;
  rating: number;
  comment: string | null;
  pros: string | null;
  cons: string | null;
  images: string[];
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  sellerReply: string | null;
  createdAt: Date;
  user: { name: string | null; avatar: string | null };
}

export function ReviewItem({ review }: { review: ReviewData }) {
  const [helpfulCount, setHelpfulCount] = useState(review.helpfulCount);
  const [voted, setVoted] = useState(false);
  const [, startTransition] = useTransition();

  function handleHelpful() {
    if (voted) return;
    setVoted(true);
    setHelpfulCount((c) => c + 1);
    startTransition(async () => {
      const result = await markReviewHelpful(review.id);
      if (!result.success) {
        setVoted(false);
        setHelpfulCount((c) => c - 1);
      }
    });
  }

  return (
    <div className="flex gap-3 border-b border-[var(--color-ink-100)] py-5 last:border-none">
      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--color-brand-100)] text-sm font-semibold text-[var(--color-brand-600)]">
        {review.user.avatar ? (
          <Image src={review.user.avatar} alt="" width={36} height={36} className="object-cover" />
        ) : (
          (review.user.name ?? "У")[0]?.toUpperCase()
        )}
      </div>

      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-medium text-[var(--color-ink-900)]">{review.user.name ?? "Покупатель"}</span>
          {review.isVerifiedPurchase && (
            <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--color-success-600)]">
              <BadgeCheck className="size-3.5" /> Проверенная покупка
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-2">
          <RatingStars rating={review.rating} />
          <span className="text-[11px] text-[var(--color-ink-400)]">
            {formatDistanceToNow(review.createdAt, { addSuffix: true, locale: ru })}
          </span>
        </div>

        {review.comment && <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-ink-700)]">{review.comment}</p>}

        {(review.pros || review.cons) && (
          <div className="mt-2 flex flex-col gap-1 text-[13px]">
            {review.pros && (
              <p>
                <span className="font-medium text-[var(--color-success-600)]">Достоинства: </span>
                {review.pros}
              </p>
            )}
            {review.cons && (
              <p>
                <span className="font-medium text-[var(--color-danger-500)]">Недостатки: </span>
                {review.cons}
              </p>
            )}
          </div>
        )}

        {review.images.length > 0 && (
          <div className="mt-2 flex gap-2">
            {review.images.map((url) => (
              <div key={url} className="relative size-16 overflow-hidden rounded-[var(--radius-xs)] bg-[var(--color-ink-50)]">
                <Image src={url} alt="Фото к отзыву" fill sizes="64px" className="object-cover" />
              </div>
            ))}
          </div>
        )}

        {review.sellerReply && (
          <div className="mt-3 rounded-[var(--radius-sm)] bg-[var(--color-ink-50)] p-3 text-[13px]">
            <p className="mb-1 font-medium text-[var(--color-ink-800)]">Ответ продавца:</p>
            <p className="text-[var(--color-ink-600)]">{review.sellerReply}</p>
          </div>
        )}

        <button
          onClick={handleHelpful}
          disabled={voted}
          className="mt-3 flex items-center gap-1.5 text-[12px] text-[var(--color-ink-500)] hover:text-[var(--color-brand-500)] disabled:hover:text-[var(--color-ink-500)]"
        >
          <ThumbsUp className={`size-3.5 ${voted ? "fill-current text-[var(--color-brand-500)]" : ""}`} />
          Полезно {helpfulCount > 0 && `(${helpfulCount})`}
        </button>
      </div>
    </div>
  );
}
