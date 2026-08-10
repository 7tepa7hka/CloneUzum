import { prisma } from "@/lib/prisma";
import { cached, CACHE_TTL } from "@/lib/redis";
import type { Locale } from "@/i18n/config";
import { pickLocaleText } from "@/lib/i18n-json";

export interface CityOption {
  id: string;
  name: string;
  slug: string;
  region: string | null;
}

export async function getCities(locale: Locale): Promise<CityOption[]> {
  return cached(`cities:list:${locale}`, CACHE_TTL.CATEGORY_TREE, async () => {
    const rows = await prisma.city.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
    return rows.map((c) => ({
      id: c.id,
      name: pickLocaleText(c.name, locale),
      slug: c.slug,
      region: c.region,
    }));
  });
}

export const DEFAULT_CITY_SLUG = "tashkent";
