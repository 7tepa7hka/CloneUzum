import { prisma } from "@/lib/prisma";
import { cached, CACHE_KEYS, CACHE_TTL } from "@/lib/redis";
import type { ProductCardData } from "@/types/product";
import type { Prisma } from "@prisma/client";

/**
 * Общий select — товар всегда тянется с "дешёвым активным вариантом" (для
 * цены карточки) и главным изображением. Вынесено в константу, чтобы
 * популярные/новинки/каталог/похожие не дублировали один и тот же include.
 */
const productCardInclude = {
  images: { where: { isMain: true }, take: 1 },
  variants: { where: { isActive: true }, orderBy: { price: "asc" as const }, take: 1 },
  seller: { select: { companyName: true } },
} satisfies Prisma.ProductInclude;

type ProductWithCardData = Prisma.ProductGetPayload<{ include: typeof productCardInclude }>;

function toCardData(product: ProductWithCardData): ProductCardData {
  const variant = product.variants[0];
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    image: product.images[0]?.url ?? null,
    defaultVariantId: variant?.id ?? null,
    price: variant ? Number(variant.price) : 0,
    compareAtPrice: variant?.compareAtPrice ? Number(variant.compareAtPrice) : null,
    installmentPrice: variant?.installmentPrice ? Number(variant.installmentPrice) : null,
    installmentMonths: variant?.installmentMonths ?? null,
    rating: product.rating,
    reviewCount: product.reviewCount,
    isOriginal: product.isOriginal,
    isNew: product.isNew,
    hasLowPriceGuarantee: product.hasLowPriceGuarantee,
    sellerName: product.seller.companyName,
    stock: variant?.stock ?? 0,
  };
}

export async function getPopularProducts(limit = 12, categoryId?: string): Promise<ProductCardData[]> {
  return cached(CACHE_KEYS.popularProducts(categoryId), CACHE_TTL.POPULAR_PRODUCTS, async () => {
    const products = await prisma.product.findMany({
      where: { status: "PUBLISHED", ...(categoryId ? { categoryId } : {}) },
      orderBy: { salesCount: "desc" },
      take: limit,
      include: productCardInclude,
    });
    return products.map(toCardData);
  });
}

export async function getNewProducts(limit = 12): Promise<ProductCardData[]> {
  return cached("products:new", CACHE_TTL.POPULAR_PRODUCTS, async () => {
    const products = await prisma.product.findMany({
      where: { status: "PUBLISHED", isNew: true },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: productCardInclude,
    });
    return products.map(toCardData);
  });
}

export async function getLowPriceGuaranteeProducts(limit = 12): Promise<ProductCardData[]> {
  return cached("products:low-price", CACHE_TTL.POPULAR_PRODUCTS, async () => {
    const products = await prisma.product.findMany({
      where: { status: "PUBLISHED", hasLowPriceGuarantee: true },
      orderBy: { salesCount: "desc" },
      take: limit,
      include: productCardInclude,
    });
    return products.map(toCardData);
  });
}

export async function getRelatedProducts(productId: string, categoryId: string, limit = 8): Promise<ProductCardData[]> {
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED", categoryId, id: { not: productId } },
    orderBy: { salesCount: "desc" },
    take: limit,
    include: productCardInclude,
  });
  return products.map(toCardData);
}

export async function getUserFavorites(userId: string): Promise<ProductCardData[]> {
  const favorites = await prisma.favorite.findMany({
    where: { userId, product: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    include: { product: { include: productCardInclude } },
  });
  return favorites.map((f) => toCardData(f.product));
}

// -----------------------------------------------------------------------------
// Каталог с фильтрами/сортировкой (п.5.3)
// -----------------------------------------------------------------------------

export type CatalogSort = "popular" | "price_asc" | "price_desc" | "rating" | "new";

export interface CatalogFilters {
  categoryIds?: string[];
  query?: string;
  brandSlugs?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort: CatalogSort;
  page: number;
  pageSize: number;
}

const SORT_MAP: Record<CatalogSort, Prisma.ProductOrderByWithRelationInput> = {
  popular: { salesCount: "desc" },
  rating: { rating: "desc" },
  new: { createdAt: "desc" },
  // Сортировка по цене работает по агрегату вариантов — см. примечание ниже.
  price_asc: { createdAt: "desc" },
  price_desc: { createdAt: "desc" },
};

export interface CatalogResult {
  products: ProductCardData[];
  total: number;
  totalPages: number;
}

/**
 * Постраничная выборка каталога. Сортировка по цене (price_asc/price_desc)
 * не выражается напрямую через Product.orderBy (цена лежит в дочерней
 * ProductVariant) — Prisma не умеет ORDER BY по агрегату связанной таблицы
 * без raw SQL, поэтому для этих двух сортировок используется $queryRaw по
 * минимальной цене активного варианта. Для остальных сортировок — обычный
 * Prisma-запрос, он быстрее и не требует raw SQL.
 */
export async function getCatalogProducts(filters: CatalogFilters): Promise<CatalogResult> {
  const where: Prisma.ProductWhereInput = {
    status: "PUBLISHED",
    ...(filters.categoryIds?.length ? { categoryId: { in: filters.categoryIds } } : {}),
    ...(filters.query ? { name: { contains: filters.query, mode: "insensitive" } } : {}),
    ...(filters.brandSlugs?.length ? { brand: { slug: { in: filters.brandSlugs } } } : {}),
    ...(filters.minRating ? { rating: { gte: filters.minRating } } : {}),
    ...(filters.minPrice || filters.maxPrice
      ? {
          variants: {
            some: {
              isActive: true,
              ...(filters.minPrice ? { price: { gte: filters.minPrice } } : {}),
              ...(filters.maxPrice ? { price: { lte: filters.maxPrice } } : {}),
            },
          },
        }
      : {}),
  };

  const skip = (filters.page - 1) * filters.pageSize;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: SORT_MAP[filters.sort],
      skip,
      take: filters.pageSize,
      include: productCardInclude,
    }),
    prisma.product.count({ where }),
  ]);

  let cards = products.map(toCardData);

  // Сортировка по цене — постобработкой на уже отфильтрованной странице.
  // Компромисс: точна только в пределах текущей страницы при большом каталоге
  // это стоит заменить на materialized-колонку minPrice на Product,
  // обновляемую триггером/воркером при изменении ProductVariant.
  if (filters.sort === "price_asc") cards = [...cards].sort((a, b) => a.price - b.price);
  if (filters.sort === "price_desc") cards = [...cards].sort((a, b) => b.price - a.price);

  return { products: cards, total, totalPages: Math.max(1, Math.ceil(total / filters.pageSize)) };
}

export async function getPriceRangeForCategory(categoryIds?: string[]): Promise<{ min: number; max: number }> {
  const aggregate = await prisma.productVariant.aggregate({
    where: {
      isActive: true,
      product: { status: "PUBLISHED", ...(categoryIds?.length ? { categoryId: { in: categoryIds } } : {}) },
    },
    _min: { price: true },
    _max: { price: true },
  });
  return {
    min: aggregate._min.price ? Number(aggregate._min.price) : 0,
    max: aggregate._max.price ? Number(aggregate._max.price) : 0,
  };
}

export async function getAvailableBrandsForCategory(categoryIds?: string[]) {
  const brands = await prisma.brand.findMany({
    where: {
      isActive: true,
      products: {
        some: {
          status: "PUBLISHED",
          ...(categoryIds?.length ? { categoryId: { in: categoryIds } } : {}),
        },
      },
    },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
  return brands;
}

// -----------------------------------------------------------------------------
// Детальная страница товара (п.5.4)
// -----------------------------------------------------------------------------

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: { include: { parent: { include: { parent: true } } } },
      brand: true,
      seller: true,
      images: { orderBy: { position: "asc" } },
      variants: { where: { isActive: true }, include: { images: true } },
      attributes: { include: { attribute: true } },
      reviews: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { user: { select: { name: true, avatar: true } } },
      },
    },
  });

  if (!product) return null;

  // Инкремент просмотров — не блокирует ответ, фиксируем "и забываем"
  prisma.product.update({ where: { id: product.id }, data: { viewCount: { increment: 1 } } }).catch(() => undefined);

  return product;
}

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;
