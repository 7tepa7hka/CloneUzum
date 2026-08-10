"use client";

import * as React from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { processPayout } from "@/actions/admin-finance.actions";
import { formatPrice } from "@/lib/utils";

interface PayoutCardProps {
  id: string;
  sellerName: string;
  amount: number;
  sellerBalance: number;
  requisites: { cardNumber: string; cardHolder: string };
  createdAt: Date;
}

export function PayoutCard({ id, sellerName, amount, sellerBalance, requisites, createdAt }: PayoutCardProps) {
  const [isHidden, setIsHidden] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  function handle(approve: boolean) {
    startTransition(async () => {
      const result = await processPayout(id, approve);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setIsHidden(true);
      toast.success(approve ? "Выплата проведена" : "Заявка отклонена");
    });
  }

  if (isHidden) return null;

  return (
    <div className="flex items-center gap-3 border-b border-[var(--color-ink-100)] p-3.5 last:border-none">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-[var(--color-ink-900)]">{sellerName}</p>
        <p className="text-[12px] text-[var(--color-ink-500)]">
          {requisites.cardNumber} · {requisites.cardHolder}
        </p>
        <p className="text-[11px] text-[var(--color-ink-400)]">
          Баланс продавца: {formatPrice(sellerBalance)} · заявка от {createdAt.toLocaleDateString("ru-RU")}
        </p>
      </div>
      <span className="shrink-0 text-[14px] font-bold text-[var(--color-ink-900)]">{formatPrice(amount)}</span>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant="outline" disabled={isPending} onClick={() => handle(false)}>
          <X className="size-3.5" /> Отклонить
        </Button>
        <Button size="sm" disabled={isPending} onClick={() => handle(true)}>
          <Check className="size-3.5" /> Выплатить
        </Button>
      </div>
    </div>
  );
}
