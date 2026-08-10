import type { ProductStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

const CONFIG: Record<ProductStatus, { label: string; className: string }> = {
  DRAFT: { label: "Черновик", className: "bg-[var(--color-ink-100)] text-[var(--color-ink-600)]" },
  PENDING_MODERATION: { label: "На модерации", className: "bg-[var(--color-warning-50)] text-[var(--color-warning-500)]" },
  PUBLISHED: { label: "Опубликован", className: "bg-[var(--color-success-50)] text-[var(--color-success-600)]" },
  REJECTED: { label: "Отклонён", className: "bg-[var(--color-danger-50)] text-[var(--color-danger-500)]" },
  ARCHIVED: { label: "В архиве", className: "bg-[var(--color-ink-100)] text-[var(--color-ink-500)]" },
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  const config = CONFIG[status];
  return <span className={cn("inline-flex items-center rounded-[var(--radius-xs)] px-2 py-1 text-[11px] font-medium", config.className)}>{config.label}</span>;
}
