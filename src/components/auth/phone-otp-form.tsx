"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { requestLoginOtp, startRegistration } from "@/actions/auth.actions";
import { phoneSchema, otpCodeSchema } from "@/schemas/auth.schema";

interface PhoneOtpFormProps {
  mode: "login" | "register";
}

/**
 * Один компонент обслуживает и вход, и регистрацию — разница только в том,
 * какой Server Action запрашивает первый код (startRegistration дополнительно
 * сохраняет имя). Финальный шаг (проверка кода + создание сессии) идентичен:
 * signIn("phone-otp", ...) сам создаёт пользователя, если его ещё нет
 * (см. auth.ts), поэтому регистрация технически не требует отдельного
 * провайдера — только отдельного экрана с полем "Имя".
 */
export function PhoneOtpForm({ mode }: PhoneOtpFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  const [step, setStep] = React.useState<"phone" | "code">("phone");
  const [phone, setPhone] = React.useState("+998");
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [isPending, startTransition] = React.useTransition();
  const [resendCooldown, setResendCooldown] = React.useState(0);

  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    const phoneCheck = phoneSchema.safeParse(phone);
    if (!phoneCheck.success) {
      toast.error(phoneCheck.error.issues[0]?.message ?? "Некорректный номер");
      return;
    }
    if (mode === "register" && name.trim().length < 2) {
      toast.error("Введите имя");
      return;
    }

    startTransition(async () => {
      const result =
        mode === "register"
          ? await startRegistration({ phone, name, acceptTerms: true })
          : await requestLoginOtp({ phone });

      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setStep("code");
      setResendCooldown(60);
      toast.success("Код отправлен по SMS");
    });
  }

  function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    const codeCheck = otpCodeSchema.safeParse(code);
    if (!codeCheck.success) {
      toast.error(codeCheck.error.issues[0]?.message ?? "Некорректный код");
      return;
    }

    startTransition(async () => {
      const result = await signIn("phone-otp", { phone, code, redirect: false });
      if (result?.error) {
        toast.error("Неверный код. Попробуйте ещё раз.");
        return;
      }
      toast.success(mode === "register" ? "Добро пожаловать!" : "Вы вошли в аккаунт");
      router.push(callbackUrl);
      router.refresh();
    });
  }

  if (step === "phone") {
    return (
      <form onSubmit={handleRequestCode} className="flex flex-col gap-3">
        {mode === "register" && (
          <div>
            <label htmlFor="register-name" className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">
              Имя
            </label>
            <Input id="register-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" autoFocus />
          </div>
        )}
        <div>
          <label htmlFor="phone-input" className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">
            Номер телефона
          </label>
          <Input
            id="phone-input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+998 XX XXX-XX-XX"
            autoFocus={mode === "login"}
            inputMode="tel"
          />
        </div>
        <Button type="submit" disabled={isPending} className="mt-1">
          {isPending ? "Отправка..." : "Получить код"}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleVerifyCode} className="flex flex-col gap-3">
      <p className="text-[13px] text-[var(--color-ink-500)]">
        Код отправлен на номер <span className="font-medium text-[var(--color-ink-800)]">{phone}</span>
      </p>
      <label htmlFor="otp-code-input" className="sr-only">
        Код из SMS
      </label>
      <Input
        id="otp-code-input"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        placeholder="• • • • • •"
        inputMode="numeric"
        autoFocus
        className="text-center text-lg tracking-[0.3em]"
      />
      <Button type="submit" disabled={isPending || code.length < 6}>
        {isPending ? "Проверка..." : "Подтвердить"}
      </Button>
      <div className="flex items-center justify-between text-[13px]">
        <button type="button" onClick={() => setStep("phone")} className="text-[var(--color-ink-500)] hover:text-[var(--color-ink-700)]">
          Изменить номер
        </button>
        <button
          type="button"
          disabled={resendCooldown > 0}
          onClick={(e) => handleRequestCode(e as unknown as React.FormEvent)}
          className="font-medium text-[var(--color-brand-500)] disabled:text-[var(--color-ink-400)]"
        >
          {resendCooldown > 0 ? `Повторно через ${resendCooldown}с` : "Отправить код ещё раз"}
        </button>
      </div>
    </form>
  );
}
