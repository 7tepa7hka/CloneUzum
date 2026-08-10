import { PrismaClient, Prisma } from "@prisma/client";
import { configureProductsIndex, getProductsIndex } from "../src/lib/meilisearch";

const prisma = new PrismaClient();

/**
 * Явный include + производный тип через Prisma.ProductGetPayload — тот же
 * надёжный паттерн, что и в src/lib/data/products.ts (productCardInclude).
 * Раньше здесь была стрелочная функция с неявным выводом типа параметра
 * из products.map((product) => ...) — на сборке Next.js это почему-то
 * резолвилось в implicit any (несмотря на то, что в других файлах
 * аналогичные Prisma-запросы типизируются корректно). Explicit типизация
 * устраняет любую двусмысленность независимо от первопричины конкретного
 * поведения инференса в этом файле.
 */
const reindexInclude = {
  category: true,
  brand: true,
  seller: true,
  images: { where: { isMain: true }, take: 1 },
  variants: { where: { isActive: true }, orderBy: { price: "asc" }, take: 1 },
} satisfies Prisma.ProductInclude;

type ReindexProduct = Prisma.ProductGetPayload<{ include: typeof reindexInclude }>;

async function main() {
  console.log("🔧 Настройка индекса Meilisearch...");
  await configureProductsIndex();

  const products: ReindexProduct[] = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    include: reindexInclude,
  });

  const index = getProductsIndex();
  const documents = products.map((product: ReindexProduct) => {
    const variant = product.variants[0];
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.shortDescription ?? "",
      categoryName: JSON.stringify(product.category.name),
      categorySlug: product.category.slug,
      brandName: product.brand?.name ?? null,
      sellerName: product.seller.companyName,
      price: variant ? Number(variant.price) : 0,
      compareAtPrice: variant?.compareAtPrice ? Number(variant.compareAtPrice) : null,
      rating: product.rating,
      reviewCount: product.reviewCount,
      image: product.images[0]?.url ?? null,
      isNew: product.isNew,
      hasLowPriceGuarantee: product.hasLowPriceGuarantee,
      status: product.status,
      createdAtTimestamp: product.createdAt.getTime(),
    };
  });

  if (documents.length > 0) {
    await index.addDocuments(documents);
  }

  console.log(`✅ Переиндексировано товаров: ${documents.length}`);
}

main()
  .catch((err) => {
    console.error("❌ Ошибка переиндексации:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
