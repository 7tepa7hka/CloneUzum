import { Worker } from "bullmq";
import { redis } from "@/lib/redis";
import { logger } from "@/lib/logger";
import { sendEmail, orderConfirmationEmail, passwordResetEmail, sellerApplicationStatusEmail } from "@/lib/email";
import { getProductsIndex } from "@/lib/meilisearch";
import { prisma } from "@/lib/prisma";
import type { EmailJobData, SearchSyncJobData, OrderProcessingJobData } from "@/lib/queue";

const PREFIX = process.env.QUEUE_PREFIX ?? "uzum";

/**
 * Отдельный процесс (npm run worker / bullmq-worker в docker-compose).
 * Держать обработку тяжёлых побочных эффектов (email, поиск, начисления)
 * вне HTTP-запроса — обязательное требование для стабильного Time To First
 * Byte на checkout и админских мутациях.
 */

const emailWorker = new Worker<EmailJobData>(
  "email",
  async (job) => {
    const data = job.data;
    switch (data.kind) {
      case "order-confirmation": {
        const { subject, html } = orderConfirmationEmail(data);
        await sendEmail({ to: data.to, subject, html });
        break;
      }
      case "password-reset": {
        const { subject, html } = passwordResetEmail(data.resetUrl);
        await sendEmail({ to: data.to, subject, html });
        break;
      }
      case "seller-application-status": {
        const { subject, html } = sellerApplicationStatusEmail(data);
        await sendEmail({ to: data.to, subject, html });
        break;
      }
    }
  },
  { connection: redis, prefix: PREFIX }
);

const searchSyncWorker = new Worker<SearchSyncJobData>(
  "search-sync",
  async (job) => {
    const index = getProductsIndex();
    const data = job.data;

    if (data.kind === "delete-product") {
      await index.deleteDocument(data.productId);
      return;
    }

    const product = await prisma.product.findUnique({
      where: { id: data.productId },
      include: {
        category: true,
        brand: true,
        seller: true,
        images: { where: { isMain: true }, take: 1 },
        variants: { where: { isActive: true }, orderBy: { price: "asc" }, take: 1 },
      },
    });

    // Товар удалён или снят с публикации — убираем из индекса, а не оставляем висеть
    if (!product || product.status !== "PUBLISHED") {
      await index.deleteDocument(data.productId).catch(() => undefined);
      return;
    }

    const mainVariant = product.variants[0];
    await index.addDocuments([
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.shortDescription ?? "",
        categoryName: JSON.stringify(product.category.name),
        categorySlug: product.category.slug,
        brandName: product.brand?.name ?? null,
        sellerName: product.seller.companyName,
        price: mainVariant ? Number(mainVariant.price) : 0,
        compareAtPrice: mainVariant?.compareAtPrice ? Number(mainVariant.compareAtPrice) : null,
        rating: product.rating,
        reviewCount: product.reviewCount,
        image: product.images[0]?.url ?? null,
        isNew: product.isNew,
        hasLowPriceGuarantee: product.hasLowPriceGuarantee,
        status: product.status,
        createdAtTimestamp: product.createdAt.getTime(),
      },
    ]);
  },
  { connection: redis, prefix: PREFIX }
);

const orderProcessingWorker = new Worker<OrderProcessingJobData>(
  "order-processing",
  async (job) => {
    if (job.data.kind !== "post-payment") return;

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: job.data.orderId },
      include: { items: { include: { variant: true, seller: true } } },
    });

    // Тот же защитный паттерн, что и в checkout.actions.ts: условный UPDATE
    // с проверкой остатка в WHERE, а не безусловный decrement — исключает
    // уход stock в отрицательные значения при гонке параллельных заказов.
    await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        const result = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (result.count === 0) {
          logger.warn({ orderId: order.id, variantId: item.variantId }, "Недостаточно остатка при пост-обработке оплаченного заказа — требуется ручная проверка");
        }
      }

      for (const item of order.items) {
        await tx.transaction.create({
          data: {
            sellerId: item.sellerId,
            type: "sale",
            amount: Number(item.total) * (1 - item.seller.commissionRate),
            relatedOrderId: order.id,
            description: `Продажа по заказу ${order.orderNumber}`,
          },
        });
      }
    });

    logger.info({ orderId: order.id }, "Пост-обработка оплаченного заказа завершена");
  },
  { connection: redis, prefix: PREFIX }
);

for (const worker of [emailWorker, searchSyncWorker, orderProcessingWorker]) {
  worker.on("failed", (job, err) => {
    logger.error({ jobId: job?.id, queue: worker.name, err }, "Задача очереди завершилась с ошибкой");
  });
}

logger.info("BullMQ воркер запущен: email, search-sync, order-processing");
