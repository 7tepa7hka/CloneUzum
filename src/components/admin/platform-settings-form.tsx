"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updatePlatformSettings } from "@/actions/admin-finance.actions";

interface SettingsFormProps {
  initial: {
    siteName: string;
    contactEmail: string;
    contactPhone: string;
    defaultCommissionRate: number;
    freeDeliveryThreshold: number;
    autoApproveProducts: boolean;
    autoApproveReviews: boolean;
  };
}

export function PlatformSettingsForm({ initial }: SettingsFormProps) {
  const router = useRouter();
  const [siteName, setSiteName] = React.useState(initial.siteName);
  const [contactEmail, setContactEmail] = React.useState(initial.contactEmail);
  const [contactPhone, setContactPhone] = React.useState(initial.contactPhone);
  const [commissionRate, setCommissionRate] = React.useState(String(initial.defaultCommissionRate * 100));
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = React.useState(String(initial.freeDeliveryThreshold));
  const [autoApproveProducts, setAutoApproveProducts] = React.useState(initial.autoApproveProducts);
  const [autoApproveReviews, setAutoApproveReviews] = React.useState(initial.autoApproveReviews);
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await updatePlatformSettings({
        siteName,
        contactEmail,
        contactPhone,
        defaultCommissionRate: Number(commissionRate) / 100,
        freeDeliveryThreshold: Number(freeDeliveryThreshold),
        autoApproveProducts,
        autoApproveReviews,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Настройки сохранены");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-lg flex-col gap-4">
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Название платформы</label>
        <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Email поддержки</label>
          <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} type="email" required />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Телефон поддержки</label>
          <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Комиссия по умолчанию, %</label>
          <Input value={commissionRate} onChange={(e) => setCommissionRate(e.target.value)} type="number" min={0} max={100} required />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Бесплатная доставка от, сўм</label>
          <Input value={freeDeliveryThreshold} onChange={(e) => setFreeDeliveryThreshold(e.target.value)} type="number" min={0} required />
        </div>
      </div>
      <label className="flex items-center gap-2 text-[13px] text-[var(--color-ink-700)]">
        <input type="checkbox" checked={autoApproveProducts} onChange={(e) => setAutoApproveProducts(e.target.checked)} className="size-4" />
        Автоматически публиковать товары без модерации
      </label>
      <label className="flex items-center gap-2 text-[13px] text-[var(--color-ink-700)]">
        <input type="checkbox" checked={autoApproveReviews} onChange={(e) => setAutoApproveReviews(e.target.checked)} className="size-4" />
        Автоматически публиковать отзывы без модерации
      </label>
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Сохранение..." : "Сохранить настройки"}
      </Button>
    </form>
  );
}
