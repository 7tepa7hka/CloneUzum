import Link from "next/link";
import type { Metadata } from "next";
import { PhoneOtpForm } from "@/components/auth/phone-otp-form";

export const metadata: Metadata = { title: "Регистрация" };

export default function RegisterPage() {
  return (
    <div>
      <h1 className="mb-1 text-lg font-bold text-[var(--color-ink-900)]">Создать аккаунт</h1>
      <p className="mb-5 text-[13px] text-[var(--color-ink-500)]">Регистрация займёт меньше минуты</p>

      <PhoneOtpForm mode="register" />

      <p className="mt-5 text-center text-[11px] leading-relaxed text-[var(--color-ink-400)]">
        Регистрируясь, вы соглашаетесь с{" "}
        <Link href="/terms-of-use" className="underline hover:text-[var(--color-ink-600)]">
          пользовательским соглашением
        </Link>{" "}
        и{" "}
        <Link href="/privacy-policy" className="underline hover:text-[var(--color-ink-600)]">
          политикой конфиденциальности
        </Link>
      </p>

      <p className="mt-4 text-center text-[13px] text-[var(--color-ink-500)]">
        Уже есть аккаунт?{" "}
        <Link href="/login" className="font-medium text-[var(--color-brand-500)] hover:underline">
          Войти
        </Link>
      </p>
    </div>
  );
}
