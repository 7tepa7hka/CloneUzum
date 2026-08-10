import Redis from "ioredis";
import { logger } from "@/lib/logger";

const globalForRedis = globalThis as unknown as { redis: Redis | undefined };

export const redis =
  globalForRedis.redis ??
  new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
    maxRetriesPerRequest: 3,
    lazyConnect: false,
  });

redis.on("error", (err) => logger.error({ err }, "Redis connection error"));

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}

/**
 * TTL (в секундах) для ключей кэша — единый источник правды, чтобы значения
 * не расползались по коду (см. п.10.1 ТЗ: дерево категорий 1ч, товары 15мин,
 * баннеры 30мин, поиск 5мин).
 */
export const CACHE_TTL = {
  CATEGORY_TREE: 60 * 60,
  POPULAR_PRODUCTS: 15 * 60,
  BANNERS: 30 * 60,
  SEARCH_RESULTS: 5 * 60,
  GUEST_CART: 60 * 60 * 24 * 30,
} as const;

export const CACHE_KEYS = {
  categoryTree: () => "categories:tree",
  popularProducts: (categoryId?: string) =>
    categoryId ? `products:popular:${categoryId}` : "products:popular:all",
  banners: (position: string) => `banners:${position}`,
  searchQuery: (q: string) => `search:${q.toLowerCase().trim()}`,
  searchPopular: () => "search:popular",
  guestCart: (sessionId: string) => `cart:guest:${sessionId}`,
  rateLimit: (bucket: string, id: string) => `ratelimit:${bucket}:${id}`,
} as const;

/**
 * Универсальный кэш-обёртка: "получить или посчитать и сохранить".
 * Используется в data-fetching слое (например src/lib/data/categories.ts),
 * чтобы не дублировать try/get/set в каждом месте.
 */
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  compute: () => Promise<T>
): Promise<T> {
  const hit = await redis.get(key);
  if (hit) {
    try {
      return JSON.parse(hit) as T;
    } catch {
      // повреждённое значение в кэше — просто пересчитываем
    }
  }

  const value = await compute();
  await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
  return value;
}

/**
 * Простой rate limiter на скользящем окне через Redis INCR + EXPIRE.
 * Используется в middleware для API (100 req/min) и авторизации (5 req/min) — п.11.
 */
export async function rateLimit(
  bucket: string,
  identifier: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  const key = CACHE_KEYS.rateLimit(bucket, identifier);
  const current = await redis.incr(key);
  if (current === 1) {
    await redis.expire(key, windowSeconds);
  }
  return { allowed: current <= limit, remaining: Math.max(0, limit - current) };
}
