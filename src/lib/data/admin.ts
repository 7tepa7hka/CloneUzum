import { prisma } from "@/lib/prisma";

export async function getAdminDashboardStats() {
  const [totalUsers, totalSellers, pendingProducts, pendingSellers, totalOrders, revenueAgg] = await Promise.all([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.sellerProfile.count({ where: { status: "APPROVED" } }),
    prisma.product.count({ where: { status: "PENDING_MODERATION" } }),
    prisma.sellerProfile.count({ where: { status: "PENDING" } }),
    prisma.order.count(),
    prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { total: true } }),
  ]);

  return { totalUsers, totalSellers, pendingProducts, pendingSellers, totalOrders, totalRevenue: Number(revenueAgg._sum.total ?? 0) };
}

export async function getPendingProducts(page = 1, pageSize = 20) {
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PENDING_MODERATION" },
      orderBy: { createdAt: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { images: { where: { isMain: true }, take: 1 }, seller: { select: { companyName: true } }, category: true, variants: { orderBy: { price: "asc" }, take: 1 } },
    }),
    prisma.product.count({ where: { status: "PENDING_MODERATION" } }),
  ]);
  return { products, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getPendingSellers() {
  return prisma.sellerProfile.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    include: { documents: true, user: { select: { name: true, email: true, phone: true } } },
  });
}

export async function getAllUsers(page = 1, pageSize = 30, search?: string) {
  const where = search
    ? { OR: [{ name: { contains: search, mode: "insensitive" as const } }, { phone: { contains: search } }, { email: { contains: search, mode: "insensitive" as const } }] }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
    prisma.user.count({ where }),
  ]);
  return { users, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getPendingPayouts() {
  return prisma.payout.findMany({ where: { status: "REQUESTED" }, orderBy: { createdAt: "asc" }, include: { seller: { select: { companyName: true, balance: true } } } });
}

export async function getAuditLog(page = 1, pageSize = 50) {
  const [logs, total] = await Promise.all([
    prisma.adminAuditLog.findMany({ orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize, include: { actor: { select: { name: true, email: true } } } }),
    prisma.adminAuditLog.count(),
  ]);
  return { logs, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
