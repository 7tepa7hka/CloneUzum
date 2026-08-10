import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CatalogEmptyState({ resetHref }: { resetHref: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-[var(--color-ink-50)]">
        <SearchX className="size-6 text-[var(--color-ink-400)]" />
      </div>
      <h3 className="text-base font-semibold text-[var(--color-ink-900)]">Ничего не найдено</h3>
      <p className="max-w-sm text-sm text-[var(--color-ink-500)]">
        Попробуйте изменить параметры фильтра или сбросить их, чтобы увидеть больше товаров.
      </p>
      <Button asChild variant="outline" size="sm">
        <Link href={resetHref}>Сбросить фильтры</Link>
      </Button>
    </div>
  );
}
