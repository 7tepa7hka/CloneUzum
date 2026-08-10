import { cache } from "react";
import { prisma } from "@/lib/prisma";

async function getUserFavoriteIdsUncached(userId: string): Promise<string[]> {
  const favorites = await prisma.favorite.findMany({ where: { userId }, select: { productId: true } });
  return favorites.map((f) => f.productId);
}

export const getUserFavoriteIds = cache(getUserFavoriteIdsUncached);
