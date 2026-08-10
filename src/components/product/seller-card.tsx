import Link from "next/link";
import Image from "next/image";
import { Store, ChevronRight } from "lucide-react";
import { RatingStars } from "@/components/ui/rating-stars";

interface SellerCardProps {
  id: string;
  companyName: string;
  companyLogo: string | null;
  rating: number;
}

export function SellerCard({ id, companyName, companyLogo, rating }: SellerCardProps) {
  return (
    <Link
      href={`/seller/${id}`}
      className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-3.5 transition-colors hover:border-[var(--color-ink-200)]"
    >
      <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-ink-50)]">
        {companyLogo ? (
          <Image src={companyLogo} alt={companyName} width={44} height={44} className="object-cover" />
        ) : (
          <Store className="size-5 text-[var(--color-ink-400)]" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-[var(--color-ink-900)]">{companyName}</p>
        <div className="mt-0.5 flex items-center gap-1.5">
          <RatingStars rating={rating} />
          <span className="text-[11px] text-[var(--color-ink-500)]">{rating.toFixed(1)}</span>
        </div>
      </div>
      <ChevronRight className="size-4 shrink-0 text-[var(--color-ink-400)]" />
    </Link>
  );
}
