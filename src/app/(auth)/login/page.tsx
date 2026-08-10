import Link from "next/link";
import type { Metadata } from "next";
import { PhoneOtpForm } from "@/components/auth/phone-otp-form";
import { GoogleLoginButton } from "@/components/auth/google-login-button";
import { TelegramLoginButton } from "@/components/auth/telegram-login-button";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = { title: "Вход" };

export default function LoginPage() {
  return (
    <div>
      <h1 className="mb-1 text-lg font-bold text-[var(--color-ink-900)]">Вход в аккаунт</h1>
      <p className="mb-5 text-[13px] text-[var(--color-ink-500)]">Введите номер телефона — мы отправим код по SMS</p>

      <PhoneOtpForm mode="login" />

      <div className="my-5 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-[12px] text-[var(--color-ink-400)]">или</span>
        <Separator className="flex-1" />
      </div>

      <div className="flex flex-col gap-3">
        <GoogleLoginButton />
        <TelegramLoginButton />
      </div>

      <p className="mt-6 text-center text-[13px] text-[var(--color-ink-500)]">
        Нет аккаунта?{" "}
        <Link href="/register" className="font-medium text-[var(--color-brand-500)] hover:underline">
          Зарегистрироваться
        </Link>
      </p>
    </div>
  );
}
