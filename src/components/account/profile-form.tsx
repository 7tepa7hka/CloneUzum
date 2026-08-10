"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateProfile } from "@/actions/profile.actions";

interface ProfileFormProps {
  initialName: string;
  initialEmail: string;
  phone: string | null;
}

export function ProfileForm({ initialName, initialEmail, phone }: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = React.useState(initialName);
  const [email, setEmail] = React.useState(initialEmail);
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await updateProfile({ name, email });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Профиль обновлён");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
      <div>
        <label htmlFor="profile-name" className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">
          Имя
        </label>
        <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label htmlFor="profile-phone" className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">
          Телефон
        </label>
        <Input id="profile-phone" value={phone ?? "Не указан"} disabled />
        <p className="mt-1 text-[11px] text-[var(--color-ink-400)]">Телефон используется для входа и не может быть изменён здесь</p>
      </div>
      <div>
        <label htmlFor="profile-email" className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">
          Email
        </label>
        <Input id="profile-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" type="email" />
      </div>
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Сохранение..." : "Сохранить изменения"}
      </Button>
    </form>
  );
}
