"use server";

import { z } from "zod";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getCartWithDetails } from "@/lib/data/cart";
import { getPaymentProvider, type OnlinePaymentMethod } from "@/lib/payments";
import { enqueueEmail } from "@/lib/queue";
import { logger } from "@/lib/logger";
import type { PaymentMethod, DeliveryMethod } from "@prisma/client";
import type { ActionResult } from "./auth.actions";

const checkoutSchema = z.object({
  deliveryMethod: z.enum(["PICKUP_POINT", "COURIER"]),
  addressId: z.string().optional(),
  pickupPointId: z.string().optional(),
  paymentMethod: z.enum(["CASH_ON_DELIVERY", "CARD_ON_DELIVERY", "CLICK", "PAYME", "UZUM_BANK", "INSTALLMENT"]),
  note: z.string().max(500).optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

const ONLINE_METHODS: OnlinePaymentMethod[] = ["CLICK", "PAYME", "UZUM_BANK"];

class InsufficientStockError extends Error {
  constructor(public productName: string) {
    super(`Insufficient stock for ${productName}`);
  }
}

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  return `UZM-${year}-${nanoid(8).toUpperCase()}`;
}

export async function createOrder(input: CheckoutInput): Promise<ActionResult<{ orderId: string; orderNumber: string; redirectUrl: string | null }>> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Войдите, чтобы оформить заказ" };
  }

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Проверьте правильность заполнения формы" };
  }
  const data = parsed.data;

  if (data.deliveryMethod === "COURIER" && !data.addressId) {
    return { success: false, error: "Выберите адрес доставки" };
  }
  if (data.deliveryMethod === "PICKUP_POINT" && !data.pickupPointId) {
    return { success: false, error: "Выберите пункт выдачи" };
  }

  const cart = await getCartWithDetails();
  if (cart.itemCount === 0) {
    return { success: false, error: "Корзина пуста" };
  }

  const allItems = cart.groups.flatMap((g) => g.items);
  const orderNumber = generateOrderNumber();
  const isOnlinePayment = ONLINE_METHODS.includes(data.paymentMethod as OnlinePaymentMethod);

  // Предварительная проверка остатков одним batched-запросом (не N+1) —
  // для онлайн-оплаты это единственная проверка (авторитетное списание
  // произойдёт только после вебхука, см. ниже), для оплаты при получении
  // это лишь ранний UX-фидбек — окончательная защита от overselling ниже,
  // на условном UPDATE внутри транзакции.
  const variantIds = allItems.map((item) => item.variant.id);
  const currentVariants = await prisma.productVariant.findMany({ where: { id: { in: variantIds } } });
  const stockByVariantId = new Map(currentVariants.map((v) => [v.id, v.stock]));

  for (const item of allItems) {
    const availableStock = stockByVariantId.get(item.variant.id) ?? 0;
    if (availableStock < item.quantity) {
      return { success: false, error: `Товар «${item.product.name}» больше недоступен в нужном количестве` };
    }
  }

  let order: { id: string };

  try {
    order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: session.user.id,
          status: "PENDING",
          subtotal: cart.subtotal,
          deliveryFee: cart.deliveryFee,
          total: cart.total,
          paymentMethod: data.paymentMethod as PaymentMethod,
          paymentStatus: "PENDING",
          deliveryMethod: data.deliveryMethod as DeliveryMethod,
          pickupPointId: data.deliveryMethod === "PICKUP_POINT" ? data.pickupPointId : null,
          addressId: data.deliveryMethod === "COURIER" ? data.addressId : null,
          note: data.note,
          items: {
            create: allItems.map((item) => ({
              productId: item.product.id,
              variantId: item.variant.id,
              sellerId: item.sellerId,
              name: item.product.name,
              price: item.currentPrice,
              quantity: item.quantity,
              total: item.currentPrice * item.quantity,
              status: "PENDING",
            })),
          },
          statusHistory: {
            create: { status: "PENDING", actorId: session.user.id, comment: "Заказ создан" },
          },
        },
      });

      // Для оплаты при получении остатки резервируются сразу — для онлайн-оплаты
      // резерв происходит только после подтверждения вебхуком (см. queue/worker.ts,
      // job "post-payment"), иначе неоплаченный заказ мог бы бесконечно морозить сток.
      //
      // Условие `stock: { gte: item.quantity }` в WHERE — это защита от гонки
      // (overselling): если два параллельных запроса прошли проверку выше
      // одновременно, только один updateMany реально спишет остаток (affected
      // rows = 1), у второго count будет 0, и мы откатим всю транзакцию,
      // а не молча уведём stock в минус.
      if (!isOnlinePayment) {
        for (const item of allItems) {
          const result = await tx.productVariant.updateMany({
            where: { id: item.variant.id, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (result.count === 0) {
            throw new InsufficientStockError(item.product.name);
          }
        }
        await tx.order.update({ where: { id: createdOrder.id }, data: { status: "CONFIRMED" } });
      }

      await tx.cartItem.deleteMany({ where: { cartId: cart.cartId! } });

      return createdOrder;
    });
  } catch (err) {
    if (err instanceof InsufficientStockError) {
      return { success: false, error: `Товар «${err.productName}» раскупили, пока вы оформляли заказ. Обновите корзину.` };
    }
    throw err;
  }

  let redirectUrl: string | null = null;

  if (isOnlinePayment) {
    const provider = getPaymentProvider(data.paymentMethod as OnlinePaymentMethod);
    const returnUrl = `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?order=${orderNumber}`;

    try {
      const payment = await provider.createPayment({ orderId: order.id, orderNumber, amount: cart.total, returnUrl });
      redirectUrl = payment.redirectUrl;

      await prisma.payment.create({
        data: {
          orderId: order.id,
          provider: data.paymentMethod as PaymentMethod,
          providerTxId: payment.providerTxId,
          amount: cart.total,
          status: "PENDING",
        },
      });
    } catch (err) {
      // Заказ и списание остатков уже закоммичены выше — если платёжный
      // провайдер недоступен именно на этом шаге, нельзя оставить заказ
      // висеть в PENDING без единого способа его оплатить (корзина уже
      // пуста, пользователь не может "попробовать снова" тем же путём).
      // Отменяем заказ явно и возвращаем понятную ошибку вместо падения
      // в необработанное исключение Server Action.
      logger.error({ err, orderId: order.id, orderNumber }, "Не удалось инициализировать онлайн-оплату");

      await prisma.$transaction([
        prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED", paymentStatus: "FAILED" } }),
        prisma.orderStatusHistory.create({
          data: { orderId: order.id, status: "CANCELLED", comment: "Платёжный провайдер недоступен при создании заказа" },
        }),
      ]);

      return {
        success: false,
        error: "Не удалось подключиться к платёжной системе. Заказ отменён, попробуйте оформить его ещё раз.",
      };
    }
  } else {
    // enqueueEmail не вызываем вовсе, если у пользователя нет email (вход
    // по телефону не требует email) — иначе воркер молча получает задачу
    // "отправить письмо на пустой адрес", которая всегда будет падать и
    // засорять очередь бесполезными retry/failed job.
    if (session.user.email) {
      await enqueueEmail({
        kind: "order-confirmation",
        to: session.user.email,
        orderNumber,
        total: `${cart.total.toLocaleString("ru-RU")} сўм`,
        name: session.user.name ?? null,
      }).catch(() => undefined);
    }
  }

  return { success: true, data: { orderId: order.id, orderNumber, redirectUrl } };
}
