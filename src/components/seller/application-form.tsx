"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUploader, type UploadedImage } from "@/components/shared/image-uploader";
import { applyAsSeller } from "@/actions/seller.actions";

export function SellerApplicationForm({ isAuthenticated }: { isAuthenticated: boolean }) {
  const router = useRouter();
  const [companyName, setCompanyName] = React.useState("");
  const [inn, setInn] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("+998");
  const [contactEmail, setContactEmail] = React.useState("");
  const [legalAddress, setLegalAddress] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [documents, setDocuments] = React.useState<UploadedImage[]>([]);
  const [isPending, startTransition] = React.useTransition();

  if (!isAuthenticated) {
    return (
      <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-ink-200)] p-6 text-center">
        <p className="mb-3 text-sm text-[var(--color-ink-600)]">Чтобы подать заявку, сначала войдите или зарегистрируйтесь</p>
        <Button onClick={() => router.push("/login?callbackUrl=/become-seller")}>Войти</Button>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (documents.length === 0) {
      toast.error("Прикрепите хотя бы один документ");
      return;
    }

    startTransition(async () => {
      const result = await applyAsSeller({
        companyName,
        inn,
        contactPhone,
        contactEmail,
        legalAddress,
        description: description || undefined,
        documentUrls: documents.map((d) => d.url),
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Заявка отправлена! Мы рассмотрим её в течение 1-2 рабочих дней.");
      router.push("/seller");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-lg flex-col gap-4">
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Название компании</label>
        <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder='ООО "Пример"' required />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">ИНН</label>
          <Input value={inn} onChange={(e) => setInn(e.target.value)} placeholder="123456789" required />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Телефон</label>
          <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} required />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Email для связи</label>
        <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} type="email" required />
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Юридический адрес</label>
        <Input value={legalAddress} onChange={(e) => setLegalAddress(e.target.value)} required />
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">О компании (необязательно)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full resize-none rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] p-2.5 text-sm focus:border-[var(--color-brand-500)] focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Документы (свидетельство ИП/ООО, лицензии)</label>
        <ImageUploader bucket="documents" images={documents} onChange={setDocuments} maxFiles={5} />
      </div>

      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? "Отправка..." : "Отправить заявку"}
      </Button>
    </form>
  );
}
