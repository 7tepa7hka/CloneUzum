import { PrismaClient } from "@prisma/client";

/**
 * В dev-режиме Next.js пересоздаёт модули при каждом hot-reload — без
 * глобального кэша это плодило бы новое подключение к Postgres на каждое
 * сохранение файла и быстро исчерпывало бы connection pool.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
