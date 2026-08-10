import { prisma } from "@/lib/prisma";

export async function getSellerProfileByUserId(userId: string) {
  return prisma.sellerProfile.findUnique({ where: { userId } });
}

export async function getSellerDashboardStats(sellerId: string) {
  const [totalProducts, activeProducts, pendingOrders, last30DaysOrders, revenueAgg] = await Promise.all([
    prisma.product.count({ where: { sellerId } }),
    prisma.product.count({ where: { sellerId, status: "PUBLISHED" } }),
    prisma.orderItem.count({ where: { sellerId, status: "PENDING" } }),
    prisma.orderItem.findMany({
      where: { sellerId, order: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      select: { total: true, order: { select: { createdAt: true } } },
    }),
    prisma.transaction.aggregate({ where: { sellerId, type: "sale" }, _sum: { amount: true } }),
  ]);

  // Группировка выручки по дням для графика (последние 30 дней) — Recharts
  // ожидает плоский массив {date, revenue}, агрегируем здесь, а не на клиенте.
  const revenueByDay = new Map<string, number>();
  for (const item of last30DaysOrders) {
    const dateKey = item.order.createdAt.toISOString().slice(0, 10);
    revenueByDay.set(dateKey, (revenueByDay.get(dateKey) ?? 0) + Number(item.total));
  }

  const chartData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000);
    const key = date.toISOString().slice(0, 10);
    return { date: date.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" }), revenue: revenueByDay.get(key) ?? 0 };
  });

  return {
    totalProducts,
    activeProducts,
    pendingOrders,
    totalRevenue: Number(revenueAgg._sum.amount ?? 0),
    chartData,
  };
}

export async function getSellerProducts(sellerId: string, page = 1, pageSize = 20) {
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where: { sellerId },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { images: { where: { isMain: true }, take: 1 }, variants: { select: { price: true, stock: true } } },
    }),
    prisma.product.count({ where: { sellerId } }),
  ]);
  return { products, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getSellerOrderItems(sellerId: string, page = 1, pageSize = 20) {
  const [items, total] = await Promise.all([
    prisma.orderItem.findMany({
      where: { sellerId },
      orderBy: { id: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { order: { select: { orderNumber: true, createdAt: true, user: { select: { name: true, phone: true } } } }, product: { include: { images: { where: { isMain: true }, take: 1 } } } },
    }),
    prisma.orderItem.count({ where: { sellerId } }),
  ]);
  return { items, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getSellerTransactions(sellerId: string, page = 1, pageSize = 30) {
  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({ where: { sellerId }, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
    prisma.transaction.count({ where: { sellerId } }),
  ]);
  return { transactions, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
