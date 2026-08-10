"use client";

import * as React from "react";
import Link from "next/link";
import { Check, X, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import * as Dialog from "@radix-ui/react-dialog";
import { approveSeller, rejectSeller } from "@/actions/admin-moderation.actions";

interface SellerModerationCardProps {
  id: string;
  companyName: string;
  inn: string;
  contactPhone: string | null;
  contactEmail: string | null;
  legalAddress: string | null;
  description: string | null;
  documents: Array<{ id: string; fileUrl: string }>;
  createdAt: Date;
}

export function SellerModerationCard(props: SellerModerationCardProps) {
  const [isRejectOpen, setIsRejectOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [isHidden, setIsHidden] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  function handleApprove() {
    startTransition(async () => {
      const result = await approveSeller(props.id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setIsHidden(true);
      toast.success("Продавец одобрен");
    });
  }

  function handleReject() {
    if (!reason.trim()) {
      toast.error("Укажите причину отклонения");
      return;
    }
    startTransition(async () => {
      const result = await rejectSeller(props.id, reason);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setIsHidden(true);
      setIsRejectOpen(false);
      toast.success("Заявка отклонена");
    });
  }

  if (isHidden) return null;

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[14px] font-bold text-[var(--color-ink-900)]">{props.companyName}</h3>
          <p className="mt-0.5 text-[12px] text-[var(--color-ink-500)]">ИНН: {props.inn}</p>
          <p className="text-[12px] text-[var(--color-ink-500)]">{props.contactPhone} · {props.contactEmail}</p>
          <p className="text-[12px] text-[var(--color-ink-500)]">{props.legalAddress}</p>
          {props.description && <p className="mt-1.5 max-w-lg text-[12px] text-[var(--color-ink-600)]">{props.description}</p>}
        </div>

        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={isPending} onClick={() => setIsRejectOpen(true)}>
            <X className="size-3.5" /> Отклонить
          </Button>
          <Button size="sm" disabled={isPending} onClick={handleApprove}>
            <Check className="size-3.5" /> Одобрить
          </Button>
        </div>
      </div>

      {props.documents.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {props.documents.map((doc) => (
            <Link
              key={doc.id}
              href={doc.fileUrl}
              target="_blank"
              className="flex items-center gap-1.5 rounded-[var(--radius-xs)] bg-[var(--color-ink-50)] px-2.5 py-1.5 text-[12px] text-[var(--color-ink-700)] hover:bg-[var(--color-ink-100)]"
            >
              <FileText className="size-3.5" /> Документ
            </Link>
          ))}
        </div>
      )}

      <Dialog.Root open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--color-ink-950)]/40" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-lg)] bg-white p-5 shadow-[var(--shadow-popover)]">
            <Dialog.Title className="text-[15px] font-bold text-[var(--color-ink-900)]">Причина отклонения</Dialog.Title>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Например: неполный пакет документов, ИНН не подтверждён"
              className="mt-3 w-full resize-none rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] p-2.5 text-sm focus:border-[var(--color-brand-500)] focus:outline-none"
            />
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsRejectOpen(false)}>Отмена</Button>
              <Button variant="danger" size="sm" onClick={handleReject} disabled={isPending}>Отклонить заявку</Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
