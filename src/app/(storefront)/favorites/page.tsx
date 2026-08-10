import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { auth } from "@/auth";
import { getUserFavorites } from "@/lib/data/products";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Избранное" };

export default async function FavoritesPage() {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="container-page flex flex-col items-center gap-3 py-24 text-center">
        <Heart className="size-10 text-[var(--color-ink-300)]" />
        <h1 className="text-lg font-bold text-[var(--color-ink-900)]">Избранное</h1>
        <p className="max-w-sm text-sm text-[var(--color-ink-500)]">Войдите, чтобы сохранять понравившиеся товары и не потерять их</p>
        <Button asChild size="sm">
          <Link href="/login?callbackUrl=/favorites">Войти</Link>
        </Button>
      </div>
    );
  }

  const favorites = await getUserFavorites(session.user.id);

  if (favorites.length === 0) {
    return (
      <div className="container-page flex flex-col items-center gap-3 py-24 text-center">
        <Heart className="size-10 text-[var(--color-ink-300)]" />
        <h1 className="text-lg font-bold text-[var(--color-ink-900)]">Пока пусто</h1>
        <p className="max-w-sm text-sm text-[var(--color-ink-500)]">Нажимайте на сердечко на карточке товара, чтобы сохранить его здесь</p>
        <Button asChild size="sm">
          <Link href="/catalog/all">Перейти в каталог</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-page py-6">
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Избранное ({favorites.length})</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
        {favorites.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
