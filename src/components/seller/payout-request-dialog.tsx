"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Wallet } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { requestPayout } from "@/actions/seller-payout.actions";

export function PayoutRequestDialog({ availableBalance }: { availableBalance: number }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [amount, setAmount] = React.useState(String(availableBalance));
  const [cardNumber, setCardNumber] = React.useState("");
  const [cardHolder, setCardHolder] = React.useState("");
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await requestPayout({ amount: Number(amount), cardNumber, cardHolder });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Заявка на выплату отправлена");
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button disabled={availableBalance <= 0}>
          <Wallet className="size-4" /> Запросить выплату
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--color-ink-950)]/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-lg)] bg-white p-5 shadow-[var(--shadow-popover)]">
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="text-[15px] font-bold text-[var(--color-ink-900)]">Запрос выплаты</Dialog.Title>
            <Dialog.Close className="text-[var(--color-ink-400)] hover:text-[var(--color-ink-700)]">
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <p className="mb-3 text-[12px] text-[var(--color-ink-500)]">Доступно к выплате: {formatPrice(availableBalance)}</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Сумма, сўм</label>
              <Input type="number" min={1} max={availableBalance} value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Номер карты</label>
              <Input value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} placeholder="8600 0000 0000 0000" required />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Владелец карты</label>
              <Input value={cardHolder} onChange={(e) => setCardHolder(e.target.value)} placeholder="IVAN IVANOV" required />
            </div>
            <Button type="submit" disabled={isPending} className="mt-1">
              {isPending ? "Отправка..." : "Отправить заявку"}
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
