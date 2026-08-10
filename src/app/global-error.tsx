"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // В продакшене здесь подключается Sentry.captureException(error) —
    // конфигурация DSN уже есть в .env.example, интеграция подключается
    // отдельно при деплое (см. docs/deployment.md).
    console.error("Необработанная ошибка:", error);
  }, [error]);

  return (
    <html lang="ru">
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-[var(--color-danger-50)]">
            <AlertTriangle className="size-7 text-[var(--color-danger-500)]" />
          </div>
          <h1 className="text-xl font-bold text-[var(--color-ink-900)]">Что-то пошло не так</h1>
          <p className="max-w-sm text-sm text-[var(--color-ink-500)]">
            Мы уже знаем об этой ошибке и работаем над её исправлением. Попробуйте обновить страницу.
          </p>
          <Button onClick={reset} size="sm">Попробовать снова</Button>
        </div>
      </body>
    </html>
  );
}
