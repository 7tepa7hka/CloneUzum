"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getSellerProfileByUserId } from "@/lib/data/seller";
import { ORDER_ITEM_ALLOWED_TRANSITIONS } from "@/constants/order-status";
import type { OrderItemStatus, OrderStatus } from "@prisma/client";
import type { ActionResult } from "./auth.actions";

// Продавец меняет OrderItemStatus (свою часть заказа); статус заказа целиком
// синхронизируется отдельно — упрощённо: если ВСЕ позиции доставлены,
// заказ переводится в DELIVERED; если хотя бы одна отменена, а остальные
// не начаты — заказ можно отменить целиком.
const ITEM_TO_ORDER_STATUS: Partial<Record<OrderItemStatus, OrderStatus>> = {
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
};

export async function updateOrderItemStatus(orderItemId: string, nextStatus: OrderItemStatus): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Не авторизован" };

  const seller = await getSellerProfileByUserId(session.user.id);
  if (!seller) return { success: false, error: "Не авторизован" };

  const item = await prisma.orderItem.findFirst({ where: { id: orderItemId, sellerId: seller.id }, include: { order: { include: { items: true } } } });
  if (!item) return { success: false, error: "Позиция заказа не найдена" };

  if (!ORDER_ITEM_ALLOWED_TRANSITIONS[item.status].includes(nextStatus)) {
    return { success: false, error: `Нельзя изменить статус с "${item.status}" на "${nextStatus}"` };
  }

  await prisma.orderItem.update({ where: { id: orderItemId }, data: { status: nextStatus } });

  const orderStatus = ITEM_TO_ORDER_STATUS[nextStatus];
  if (orderStatus) {
    const siblingItems = item.order.items.filter((i) => i.id !== orderItemId);
    const allMatch = siblingItems.every((i) => i.status === nextStatus);
    if (allMatch) {
      await prisma.$transaction([
        prisma.order.update({ where: { id: item.orderId }, data: { status: orderStatus, ...(orderStatus === "DELIVERED" ? { deliveredAt: new Date() } : {}) } }),
        prisma.orderStatusHistory.create({ data: { orderId: item.orderId, status: orderStatus, actorId: session.user.id, comment: "Обновлено продавцом" } }),
      ]);
    }
  }

  revalidatePath("/seller/orders");
  return { success: true, data: undefined };
}
