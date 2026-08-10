"use client";

import * as React from "react";
import { toast } from "sonner";
import { Ban, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleUserBlock } from "@/actions/admin-users.actions";
import { cn } from "@/lib/utils";

interface UserRowProps {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role: string;
  status: string;
  createdAt: Date;
}

export function UserRow({ id, name, phone, email, role, status, createdAt }: UserRowProps) {
  const [currentStatus, setCurrentStatus] = React.useState(status);
  const [isPending, startTransition] = React.useTransition();

  function handleToggle() {
    startTransition(async () => {
      const result = await toggleUserBlock(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setCurrentStatus(result.data.status);
      toast.success(result.data.status === "BLOCKED" ? "Пользователь заблокирован" : "Пользователь разблокирован");
    });
  }

  return (
    <div className="flex items-center gap-3 border-b border-[var(--color-ink-100)] p-3.5 last:border-none">
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-[var(--color-ink-900)]">{name ?? "Без имени"}</p>
        <p className="text-[12px] text-[var(--color-ink-500)]">{phone ?? email ?? "—"}</p>
      </div>
      <span className="w-24 shrink-0 text-[12px] text-[var(--color-ink-500)]">{role}</span>
      <span className={cn("w-24 shrink-0 text-[12px] font-medium", currentStatus === "BLOCKED" ? "text-[var(--color-danger-500)]" : "text-[var(--color-success-600)]")}>
        {currentStatus === "BLOCKED" ? "Заблокирован" : "Активен"}
      </span>
      <span className="hidden w-28 shrink-0 text-[12px] text-[var(--color-ink-400)] sm:block">{new Date(createdAt).toLocaleDateString("ru-RU")}</span>

      {role !== "SUPER_ADMIN" && (
        <Button size="sm" variant={currentStatus === "BLOCKED" ? "outline" : "danger"} disabled={isPending} onClick={handleToggle}>
          {currentStatus === "BLOCKED" ? (
            <>
              <CheckCircle className="size-3.5" /> Разблокировать
            </>
          ) : (
            <>
              <Ban className="size-3.5" /> Заблокировать
            </>
          )}
        </Button>
      )}
    </div>
  );
}
