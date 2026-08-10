"use client";

import * as React from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useFavoritesStore } from "@/stores/favorites-store";
import { toggleFavorite } from "@/actions/favorites.actions";

export function FavoriteButton({ productId, className }: { productId: string; className?: string }) {
  const router = useRouter();
  const isFavorite = useFavoritesStore((s) => s.isFavorite(productId));
  const toggle = useFavoritesStore((s) => s.toggle);
  const [isPending, startTransition] = React.useTransition();

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    // Оптимистичное обновление — состояние меняется мгновенно, откатывается
    // только если сервер вернёт ошибку (например, сессия истекла).
    toggle(productId);

    startTransition(async () => {
      const result = await toggleFavorite(productId);
      if (!result.success) {
        toggle(productId); // откат
        if (result.error.includes("Войдите")) {
          toast("Войдите, чтобы сохранять товары в избранное", {
            action: { label: "Войти", onClick: () => router.push("/login") },
          });
        } else {
          toast.error(result.error);
        }
      }
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      aria-label={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
      aria-pressed={isFavorite}
      className={cn(
        "flex size-8 items-center justify-center rounded-full bg-white/90 text-[var(--color-ink-500)] shadow-[var(--shadow-card)] backdrop-blur transition-colors hover:text-[var(--color-danger-500)]",
        isFavorite && "text-[var(--color-danger-500)]",
        className
      )}
    >
      <Heart className={cn("size-[18px]", isFavorite && "fill-current")} />
    </button>
  );
}
