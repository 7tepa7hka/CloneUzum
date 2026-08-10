import type { OrderItemStatus } from "@prisma/client";

/**
 * Продавец не может, например, откатить доставленный товар обратно в
 * PENDING — это защита от случайных/злонамеренных изменений статуса.
 *
 * Раньше эта карта была продублирована в src/actions/seller-order.actions.ts
 * (серверная проверка) и src/components/seller/order-item-status-select.tsx
 * (список доступных пунктов меню) — при добавлении нового статуса кто-то
 * неизбежно забыл бы обновить один из двух файлов. Теперь оба места
 * импортируют один и тот же объект.
 */
export const ORDER_ITEM_ALLOWED_TRANSITIONS: Record<OrderItemStatus, OrderItemStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  RETURNED: [],
  CANCELLED: [],
};

export const ORDER_ITEM_STATUS_LABELS: Record<OrderItemStatus, string> = {
  PENDING: "Ожидает подтверждения",
  CONFIRMED: "Подтверждён",
  PACKED: "Собран",
  SHIPPED: "Отправлен",
  DELIVERED: "Доставлен",
  RETURNED: "Возврат",
  CANCELLED: "Отменён",
};
