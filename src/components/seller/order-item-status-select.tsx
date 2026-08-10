"use client";

import * as React from "react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { updateOrderItemStatus } from "@/actions/seller-order.actions";
import { ORDER_ITEM_ALLOWED_TRANSITIONS, ORDER_ITEM_STATUS_LABELS } from "@/constants/order-status";
import type { OrderItemStatus } from "@prisma/client";

export function OrderItemStatusSelect({ orderItemId, status }: { orderItemId: string; status: OrderItemStatus }) {
  const [current, setCurrent] = React.useState(status);
  const [isPending, startTransition] = React.useTransition();
  const nextOptions = ORDER_ITEM_ALLOWED_TRANSITIONS[current];

  function handleChange(next: OrderItemStatus) {
    const previous = current;
    setCurrent(next);
    startTransition(async () => {
      const result = await updateOrderItemStatus(orderItemId, next);
      if (!result.success) {
        setCurrent(previous);
        toast.error(result.error);
      } else {
        toast.success("Статус обновлён");
      }
    });
  }

  if (nextOptions.length === 0) {
    return <span className="text-[12px] text-[var(--color-ink-500)]">{ORDER_ITEM_STATUS_LABELS[current]}</span>;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button disabled={isPending} className="flex items-center gap-1 text-[12px] font-medium text-[var(--color-brand-600)] disabled:opacity-50">
          {ORDER_ITEM_STATUS_LABELS[current]}
          <ChevronDown className="size-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {nextOptions.map((option) => (
          <DropdownMenuItem key={option} onSelect={() => handleChange(option)}>
            Отметить: {ORDER_ITEM_STATUS_LABELS[option]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
