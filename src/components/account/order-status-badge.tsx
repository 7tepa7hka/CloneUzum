import type { OrderStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

const STATUS_CONFIG: Record<OrderStatus, { label: string; className: string }> = {
  PENDING: { label: "Ожидает подтверждения", className: "bg-[var(--color-warning-50)] text-[var(--color-warning-500)]" },
  CONFIRMED: { label: "Подтверждён", className: "bg-[var(--color-info-500)]/10 text-[var(--color-info-500)]" },
  PROCESSING: { label: "Собирается", className: "bg-[var(--color-info-500)]/10 text-[var(--color-info-500)]" },
  SHIPPED: { label: "В пути", className: "bg-[var(--color-brand-50)] text-[var(--color-brand-600)]" },
  AT_PICKUP_POINT: { label: "В пункте выдачи", className: "bg-[var(--color-brand-50)] text-[var(--color-brand-600)]" },
  DELIVERED: { label: "Доставлен", className: "bg-[var(--color-success-50)] text-[var(--color-success-600)]" },
  COMPLETED: { label: "Завершён", className: "bg-[var(--color-success-50)] text-[var(--color-success-600)]" },
  RETURNED: { label: "Возврат", className: "bg-[var(--color-ink-100)] text-[var(--color-ink-600)]" },
  CANCELLED: { label: "Отменён", className: "bg-[var(--color-danger-50)] text-[var(--color-danger-500)]" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span className={cn("inline-flex items-center rounded-[var(--radius-xs)] px-2 py-1 text-[12px] font-medium", config.className)}>
      {config.label}
    </span>
  );
}
