"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUploader, type UploadedImage } from "@/components/shared/image-uploader";
import { updateSellerSettings } from "@/actions/seller-settings.actions";

interface SellerSettingsFormProps {
  initial: {
    companyName: string;
    description: string | null;
    contactPhone: string | null;
    contactEmail: string | null;
    companyLogo: string | null;
  };
}

export function SellerSettingsForm({ initial }: SellerSettingsFormProps) {
  const router = useRouter();
  const [companyName, setCompanyName] = React.useState(initial.companyName);
  const [description, setDescription] = React.useState(initial.description ?? "");
  const [contactPhone, setContactPhone] = React.useState(initial.contactPhone ?? "");
  const [contactEmail, setContactEmail] = React.useState(initial.contactEmail ?? "");
  const [logo, setLogo] = React.useState<UploadedImage[]>(initial.companyLogo ? [{ url: initial.companyLogo, key: "logo" }] : []);
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await updateSellerSettings({ companyName, description: description || undefined, contactPhone, contactEmail, companyLogo: logo[0]?.url });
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
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Логотип компании</label>
        <ImageUploader bucket="documents" images={logo} onChange={setLogo} maxFiles={1} />
      </div>
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Название компании</label>
        <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">О компании</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full resize-none rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] p-2.5 text-sm focus:border-[var(--color-brand-500)] focus:outline-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Телефон</label>
          <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} required />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Email</label>
          <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} type="email" required />
        </div>
      </div>
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Сохранение..." : "Сохранить"}
      </Button>
    </form>
  );
}
