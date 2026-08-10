import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@prisma/client";

interface HistoryEntry {
  id: string;
  status: OrderStatus;
  comment: string | null;
  createdAt: Date;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Заказ создан",
  CONFIRMED: "Заказ подтверждён",
  PROCESSING: "Собирается на складе",
  SHIPPED: "Передан в доставку",
  AT_PICKUP_POINT: "Прибыл в пункт выдачи",
  DELIVERED: "Доставлен",
  COMPLETED: "Завершён",
  RETURNED: "Оформлен возврат",
  CANCELLED: "Заказ отменён",
};

export function OrderTimeline({ history }: { history: HistoryEntry[] }) {
  return (
    <div className="flex flex-col">
      {history.map((entry, i) => {
        const isLast = i === history.length - 1;
        return (
          <div key={entry.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              {entry.status === "CANCELLED" ? (
                <Circle className="size-4 fill-[var(--color-danger-500)] text-[var(--color-danger-500)]" />
              ) : (
                <CheckCircle2 className="size-4 fill-[var(--color-success-500)] text-white" />
              )}
              {!isLast && <div className="w-px flex-1 bg-[var(--color-ink-200)]" />}
            </div>
            <div className={cn("pb-5", isLast && "pb-0")}>
              <p className="text-[13px] font-medium text-[var(--color-ink-900)]">{STATUS_LABELS[entry.status]}</p>
              {entry.comment && <p className="text-[12px] text-[var(--color-ink-500)]">{entry.comment}</p>}
              <p className="mt-0.5 text-[11px] text-[var(--color-ink-400)]">
                {new Date(entry.createdAt).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
