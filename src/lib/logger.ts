import pino from "pino";

/**
 * Структурированный логгер.
 *
 * pino-pretty (транспорт для человекочитаемого вывода в dev) внутри себя
 * запускает worker thread, указывающий на файл по пути внутри node_modules.
 * Next.js (и Turbopack, и Webpack) при сборке серверного кода переписывает
 * пути модулей, и этот путь до воркера ломается — сайт падал на каждой
 * странице с ERR_WORKER_PATH при любом импорте logger.ts (баг найден и
 * исправлен). Пока pino не совместим с бандлерами Next.js "из коробки" —
 * используем обычный синхронный JSON-вывод без транспорта. Не так красиво
 * в консоли разработчика, зато работает везде одинаково (dev/prod, Next.js
 * и отдельные Node-скрипты вроде prisma/seed.ts и src/lib/queue/worker.ts).
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "uzum-clone" },
});

/**
 * Создаёт дочерний логгер с привязанным контекстом запроса — использовать
 * в Route Handlers / Server Actions, чтобы каждая строка лога содержала
 * requestId и, если есть, userId.
 */
export function createRequestLogger(context: { requestId: string; userId?: string }) {
  return logger.child(context);
}
