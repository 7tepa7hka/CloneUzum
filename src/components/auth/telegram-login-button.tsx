"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

interface TelegramAuthData {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

declare global {
  interface Window {
    onTelegramAuth?: (user: TelegramAuthData) => void;
  }
}

/**
 * Telegram Login Widget рендерит собственную кнопку внутри iframe и после
 * успешной авторизации в Telegram вызывает глобальный колбэк с подписанными
 * данными пользователя. Подпись проверяется на сервере (см. auth.ts,
 * telegram-provider → verifyTelegramAuth) — здесь только прокидываем сырые
 * данные в signIn, ничего не валидируем на клиенте (клиенту нельзя доверять).
 */
export function TelegramLoginButton() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;

  React.useEffect(() => {
    if (!botUsername || !containerRef.current) return;

    window.onTelegramAuth = async (user) => {
      const result = await signIn("telegram", { ...user, redirect: false });
      if (result?.error) {
        toast.error("Не удалось войти через Telegram");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    };

    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", botUsername);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "6");
    script.setAttribute("data-onauth", "onTelegramAuth(user)");
    script.setAttribute("data-request-access", "write");
    containerRef.current.appendChild(script);

    return () => {
      window.onTelegramAuth = undefined;
    };
  }, [botUsername, callbackUrl, router]);

  if (!botUsername) return null;

  return <div ref={containerRef} className="flex justify-center" />;
}
