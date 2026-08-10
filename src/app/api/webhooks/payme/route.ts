import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { paymeProvider, PAYME_ERROR, paymeError, type PaymeRpcRequest } from "@/lib/payments/payme";
import { enqueueOrderProcessing } from "@/lib/queue";
import { logger } from "@/lib/logger";

interface CheckPerformParams {
  amount: number;
  account: { order_id: string };
}
interface TransactionIdParams {
  id: string;
}
interface CreateTransactionParams extends TransactionIdParams {
  time: number;
  amount: number;
  account: { order_id: string };
}
interface CancelTransactionParams extends TransactionIdParams {
  reason: number;
}

/**
 * Payme State machine для транзакции (хранится в Payment.status + rawPayload,
 * т.к. под их "state" нет отдельного поля в нашей схеме — не заводим лишнюю
 * таблицу ради протокольной детали одного провайдера):
 *   1  = создана, ожидает подтверждения (PENDING)
 *   2  = подтверждена, деньги списаны (PAID)
 *  -1  = отменена до подтверждения (FAILED)
 *  -2  = отменена после подтверждения, т.е. возврат (REFUNDED)
 */
function toPaymeState(status: string): number {
  switch (status) {
    case "PAID":
      return 2;
    case "FAILED":
      return -1;
    case "REFUNDED":
      return -2;
    default:
      return 1;
  }
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const body = (await request.json()) as PaymeRpcRequest;

  if (!paymeProvider.verifyWebhookSignature(body, authHeader)) {
    return NextResponse.json(paymeError(body.id, -32504, "Insufficient privilege"));
  }

  switch (body.method) {
    case "CheckPerformTransaction": {
      const params = body.params as unknown as CheckPerformParams;
      const order = await prisma.order.findUnique({ where: { id: params.account.order_id } });

      if (!order) return NextResponse.json(paymeError(body.id, PAYME_ERROR.ORDER_NOT_FOUND, "Order not found"));
      if (Math.round(Number(order.total) * 100) !== params.amount) {
        return NextResponse.json(paymeError(body.id, PAYME_ERROR.INVALID_AMOUNT, "Invalid amount"));
      }
      if (order.paymentStatus === "PAID") {
        return NextResponse.json(paymeError(body.id, PAYME_ERROR.ALREADY_DONE, "Already paid"));
      }

      return NextResponse.json({ id: body.id, result: { allow: true } });
    }

    case "CreateTransaction": {
      const params = body.params as unknown as CreateTransactionParams;
      const order = await prisma.order.findUnique({ where: { id: params.account.order_id }, include: { payment: true } });
      if (!order) return NextResponse.json(paymeError(body.id, PAYME_ERROR.ORDER_NOT_FOUND, "Order not found"));

      // Идемпотентность: Payme может повторно прислать CreateTransaction —
      // если платёж с этим providerTxId уже есть, просто возвращаем его состояние.
      if (order.payment?.providerTxId === params.id) {
        return NextResponse.json({
          id: body.id,
          result: { create_time: params.time, transaction: order.payment.id, state: toPaymeState(order.payment.status) },
        });
      }

      const payment = await prisma.payment.upsert({
        where: { orderId: order.id },
        update: { providerTxId: params.id, status: "PROCESSING", rawPayload: params as unknown as object },
        create: { orderId: order.id, provider: "PAYME", providerTxId: params.id, amount: order.total, status: "PROCESSING", rawPayload: params as unknown as object },
      });

      return NextResponse.json({ id: body.id, result: { create_time: params.time, transaction: payment.id, state: 1 } });
    }

    case "PerformTransaction": {
      const params = body.params as unknown as TransactionIdParams;
      const payment = await prisma.payment.findFirst({ where: { providerTxId: params.id }, include: { order: true } });
      if (!payment) return NextResponse.json(paymeError(body.id, PAYME_ERROR.TRANSACTION_NOT_FOUND, "Transaction not found"));

      if (payment.status !== "PAID") {
        await prisma.$transaction([
          prisma.payment.update({ where: { id: payment.id }, data: { status: "PAID" } }),
          prisma.order.update({ where: { id: payment.orderId }, data: { status: "CONFIRMED", paymentStatus: "PAID" } }),
          prisma.orderStatusHistory.create({ data: { orderId: payment.orderId, status: "CONFIRMED", comment: "Оплата подтверждена Payme" } }),
        ]);
        await enqueueOrderProcessing({ kind: "post-payment", orderId: payment.orderId });
        logger.info({ orderId: payment.orderId }, "Payme: платёж подтверждён");
      }

      return NextResponse.json({ id: body.id, result: { transaction: payment.id, perform_time: Date.now(), state: 2 } });
    }

    case "CancelTransaction": {
      const params = body.params as unknown as CancelTransactionParams;
      const payment = await prisma.payment.findFirst({ where: { providerTxId: params.id } });
      if (!payment) return NextResponse.json(paymeError(body.id, PAYME_ERROR.TRANSACTION_NOT_FOUND, "Transaction not found"));

      const wasPaid = payment.status === "PAID";
      await prisma.$transaction([
        prisma.payment.update({ where: { id: payment.id }, data: { status: wasPaid ? "REFUNDED" : "FAILED" } }),
        prisma.order.update({ where: { id: payment.orderId }, data: { status: "CANCELLED", paymentStatus: wasPaid ? "REFUNDED" : "FAILED" } }),
        prisma.orderStatusHistory.create({ data: { orderId: payment.orderId, status: "CANCELLED", comment: `Отменено Payme (reason ${params.reason})` } }),
      ]);

      return NextResponse.json({ id: body.id, result: { transaction: payment.id, cancel_time: Date.now(), state: wasPaid ? -2 : -1 } });
    }

    case "CheckTransaction": {
      const params = body.params as unknown as TransactionIdParams;
      const payment = await prisma.payment.findFirst({ where: { providerTxId: params.id } });
      if (!payment) return NextResponse.json(paymeError(body.id, PAYME_ERROR.TRANSACTION_NOT_FOUND, "Transaction not found"));

      return NextResponse.json({
        id: body.id,
        result: {
          create_time: payment.createdAt.getTime(),
          perform_time: payment.status === "PAID" ? payment.updatedAt.getTime() : 0,
          cancel_time: ["FAILED", "REFUNDED"].includes(payment.status) ? payment.updatedAt.getTime() : 0,
          transaction: payment.id,
          state: toPaymeState(payment.status),
        },
      });
    }

    case "GetStatement": {
      // Отчётный метод для сверки — не критичен для основного флоу оплаты,
      // возвращаем пустой список транзакций (полная реализация — по запросу Payme при аудите).
      return NextResponse.json({ id: body.id, result: { transactions: [] } });
    }

    default:
      return NextResponse.json(paymeError(body.id, -32601, "Method not found"));
  }
}
