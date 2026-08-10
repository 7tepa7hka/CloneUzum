import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-[var(--radius-xs)] px-1.5 py-0.5 text-[11px] font-semibold leading-none",
  {
    variants: {
      variant: {
        original: "bg-[var(--color-info-500)]/10 text-[var(--color-info-500)]",
        lowPrice: "bg-[var(--color-success-50)] text-[var(--color-success-600)]",
        new: "bg-[var(--color-warning-50)] text-[var(--color-warning-500)]",
        discount: "bg-[var(--color-danger-500)] text-white",
        neutral: "bg-[var(--color-ink-100)] text-[var(--color-ink-700)]",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
