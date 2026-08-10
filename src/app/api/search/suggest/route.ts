import { NextRequest, NextResponse } from "next/server";
import { getProductsIndex } from "@/lib/meilisearch";
import { cached, CACHE_KEYS, CACHE_TTL } from "@/lib/redis";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) {
    return NextResponse.json([]);
  }

  try {
    const results = await cached(CACHE_KEYS.searchQuery(q), CACHE_TTL.SEARCH_RESULTS, async () => {
      const index = getProductsIndex();
      const { hits } = await index.search(q, {
        limit: 8,
        filter: "status = PUBLISHED",
        attributesToRetrieve: ["id", "name", "slug", "image", "categoryName"],
      });
      return hits;
    });

    return NextResponse.json(results);
  } catch (err) {
    // Meilisearch может быть недоступен локально до `docker compose up` —
    // деградируем в пустой список вместо 500, чтобы не ломать хедер целиком.
    logger.warn({ err }, "Поиск временно недоступен");
    return NextResponse.json([]);
  }
}
