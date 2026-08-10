import { Queue } from "bullmq";
import { redis } from "@/lib/redis";

const PREFIX = process.env.QUEUE_PREFIX ?? "uzum";

// BullMQ создаёт собственное подключение поверх ioredis-совместимого коннектора.
const connection = redis;

/**
 * Реестр очередей платформы. Каждая очередь — своя ответственность:
 * - email: транзакционные письма (Resend может быть недоступен — ретраи)
 * - sms: SMS вне критичного пути OTP (уведомления о заказе)
 * - search-sync: синхронизация изменений товара в Meilisearch
 * - order-processing: пост-обработка заказа после оплаты (списание остатков,
 *   начисление баллов продавцу, уведомления)
 * - import: массовый импорт товаров продавца из CSV/Excel (п.6.2)
 */
export const queues = {
  email: new Queue("email", { connection, prefix: PREFIX }),
  sms: new Queue("sms", { connection, prefix: PREFIX }),
  searchSync: new Queue("search-sync", { connection, prefix: PREFIX }),
  orderProcessing: new Queue("order-processing", { connection, prefix: PREFIX }),
  productImport: new Queue("product-import", { connection, prefix: PREFIX }),
} as const;

const DEFAULT_JOB_OPTIONS = {
  attempts: 3,
  backoff: { type: "exponential" as const, delay: 5000 },
  removeOnComplete: { age: 60 * 60 * 24 }, // храним завершённые задачи сутки для отладки
  removeOnFail: { age: 60 * 60 * 24 * 7 },
};

export type EmailJobData =
  | { kind: "order-confirmation"; to: string; orderNumber: string; total: string; name: string | null }
  | { kind: "password-reset"; to: string; resetUrl: string }
  | { kind: "seller-application-status"; to: string; approved: boolean; companyName: string; reason?: string };

export async function enqueueEmail(data: EmailJobData) {
  await queues.email.add(data.kind, data, DEFAULT_JOB_OPTIONS);
}

export type SearchSyncJobData =
  | { kind: "upsert-product"; productId: string }
  | { kind: "delete-product"; productId: string };

export async function enqueueSearchSync(data: SearchSyncJobData) {
  await queues.searchSync.add(data.kind, data, DEFAULT_JOB_OPTIONS);
}

export type OrderProcessingJobData = { kind: "post-payment"; orderId: string };

export async function enqueueOrderProcessing(data: OrderProcessingJobData) {
  await queues.orderProcessing.add(data.kind, data, DEFAULT_JOB_OPTIONS);
}

export type ProductImportJobData = { kind: "csv-import"; sellerId: string; fileUrl: string };

export async function enqueueProductImport(data: ProductImportJobData) {
  await queues.productImport.add(data.kind, data, {
    ...DEFAULT_JOB_OPTIONS,
    attempts: 1, // импорт не ретраим автоматически — при ошибке продавец видит отчёт и перезапускает сам
  });
}
