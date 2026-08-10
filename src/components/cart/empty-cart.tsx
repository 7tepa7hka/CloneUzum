import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyCart() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-[var(--color-ink-50)]">
        <ShoppingCart className="size-7 text-[var(--color-ink-300)]" />
      </div>
      <h2 className="text-base font-semibold text-[var(--color-ink-900)]">Корзина пуста</h2>
      <p className="max-w-xs text-sm text-[var(--color-ink-500)]">Добавьте товары из каталога, чтобы оформить заказ</p>
      <Button asChild size="sm">
        <Link href="/catalog/all">Перейти в каталог</Link>
      </Button>
    </div>
  );
}
