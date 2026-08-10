"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import * as Dialog from "@radix-ui/react-dialog";
import { approveProduct, rejectProduct } from "@/actions/admin-moderation.actions";
import { formatPrice } from "@/lib/utils";

interface ModerationCardProps {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  sellerName: string;
  categoryName: string;
  price: number;
  createdAt: Date;
}

export function ProductModerationCard({ id, name, slug, image, sellerName, categoryName, price, createdAt }: ModerationCardProps) {
  const [isRejectOpen, setIsRejectOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [isHidden, setIsHidden] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  function handleApprove() {
    startTransition(async () => {
      const result = await approveProduct(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setIsHidden(true);
      toast.success("Товар одобрен и опубликован");
    });
  }

  function handleReject() {
    if (!reason.trim()) {
      toast.error("Укажите причину отклонения");
      return;
    }
    startTransition(async () => {
      const result = await rejectProduct(id, reason);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setIsHidden(true);
      setIsRejectOpen(false);
      toast.success("Товар отклонён");
    });
  }

  if (isHidden) return null;

  return (
    <div className="flex items-center gap-3 border-b border-[var(--color-ink-100)] p-3.5 last:border-none">
      <div className="relative size-14 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-ink-50)]">
        {image && <Image src={image} alt="" fill sizes="56px" className="object-cover" />}
      </div>

      <div className="min-w-0 flex-1">
        <Link href={`/product/${slug}`} target="_blank" className="line-clamp-1 text-[13px] font-medium text-[var(--color-ink-900)] hover:text-[var(--color-brand-500)]">
          {name}
        </Link>
        <p className="text-[12px] text-[var(--color-ink-500)]">
          {sellerName} · {categoryName} · {formatPrice(price)}
        </p>
        <p className="text-[11px] text-[var(--color-ink-400)]">Подано: {new Date(createdAt).toLocaleDateString("ru-RU")}</p>
      </div>

      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant="outline" disabled={isPending} onClick={() => setIsRejectOpen(true)}>
          <X className="size-3.5" /> Отклонить
        </Button>
        <Button size="sm" disabled={isPending} onClick={handleApprove}>
          <Check className="size-3.5" /> Одобрить
        </Button>
      </div>

      <Dialog.Root open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--color-ink-950)]/40" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-lg)] bg-white p-5 shadow-[var(--shadow-popover)]">
            <Dialog.Title className="text-[15px] font-bold text-[var(--color-ink-900)]">Причина отклонения</Dialog.Title>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Например: некачественные фото, неполное описание, подозрение на контрафакт"
              className="mt-3 w-full resize-none rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] p-2.5 text-sm focus:border-[var(--color-brand-500)] focus:outline-none"
            />
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsRejectOpen(false)}>Отмена</Button>
              <Button variant="danger" size="sm" onClick={handleReject} disabled={isPending}>Отклонить товар</Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
