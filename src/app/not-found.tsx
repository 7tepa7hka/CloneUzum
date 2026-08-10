import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-[var(--color-ink-50)]">
        <SearchX className="size-7 text-[var(--color-ink-300)]" />
      </div>
      <h1 className="text-2xl font-bold text-[var(--color-ink-900)]">Страница не найдена</h1>
      <p className="max-w-sm text-sm text-[var(--color-ink-500)]">
        Возможно, ссылка устарела или страница была перемещена. Попробуйте вернуться на главную.
      </p>
      <div className="flex gap-2.5">
        <Button asChild variant="outline" size="sm">
          <Link href="/catalog/all">В каталог</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/">На главную</Link>
        </Button>
      </div>
    </div>
  );
}
