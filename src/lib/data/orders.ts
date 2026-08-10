import { prisma } from "@/lib/prisma";

export async function getUserOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: { include: { images: { where: { isMain: true }, take: 1 } } } } },
    },
  });
}

export async function getOrderDetail(orderId: string, userId: string) {
  return prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      items: {
        include: {
          product: { include: { images: { where: { isMain: true }, take: 1 } } },
          variant: true,
          seller: { select: { companyName: true } },
          review: true,
        },
      },
      statusHistory: { orderBy: { createdAt: "asc" } },
      address: { include: { city: true } },
      pickupPoint: true,
      payment: true,
    },
  });
}

export type OrderListItem = Awaited<ReturnType<typeof getUserOrders>>[number];
export type OrderDetail = NonNullable<Awaited<ReturnType<typeof getOrderDetail>>>;
