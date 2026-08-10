import { prisma } from "@/lib/prisma";
import { cached, CACHE_KEYS, CACHE_TTL } from "@/lib/redis";
import type { BannerPosition } from "@prisma/client";

export async function getBanners(position: BannerPosition) {
  return cached(CACHE_KEYS.banners(position), CACHE_TTL.BANNERS, async () => {
    const now = new Date();
    return prisma.banner.findMany({
      where: {
        position,
        isActive: true,
        OR: [{ startDate: null }, { startDate: { lte: now } }],
        AND: [{ OR: [{ endDate: null }, { endDate: { gte: now } }] }],
      },
      orderBy: { priority: "desc" },
    });
  });
}
