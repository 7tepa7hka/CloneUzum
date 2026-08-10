"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import type { ActionResult } from "./auth.actions";

export async function toggleFavorite(productId: string): Promise<ActionResult<{ isFavorite: boolean }>> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Войдите, чтобы добавить в избранное" };
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_productId: { userId: session.user.id, productId } },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    revalidatePath("/favorites");
    return { success: true, data: { isFavorite: false } };
  }

  await prisma.favorite.create({ data: { userId: session.user.id, productId } });
  revalidatePath("/favorites");
  return { success: true, data: { isFavorite: true } };
}
