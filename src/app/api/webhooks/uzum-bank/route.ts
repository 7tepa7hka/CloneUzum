import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uzumBankProvider } from "@/lib/payments/uzum-bank";
import { enqueueOrderProcessing } from "@/lib/queue";
import { logger } from "@/lib/logger";

interface UzumBankWebhookPayload {
  order_id: string;
  transaction_id: string;
  status: "SUCCESS" | "FAILED" | "CANCELLED";
  amount: number; // тийины
}

export async function POST(request: NextRequest) {
  const signature = request.headers.get("x-signature");
  const payload = (await request.json()) as UzumBankWebhookPayload;

  if (!uzumBankProvider.verifyWebhookSignature(payload, signature)) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  const order = await prisma.order.findUnique({ where: { id: payload.order_id } });
  if (!order) {
    return NextResponse.json({ error: "order_not_found" }, { status: 404 });
  }

  if (Math.round(Number(order.total) * 100) !== payload.amount) {
    return NextResponse.json({ error: "amount_mismatch" }, { status: 400 });
  }

  if (payload.status === "SUCCESS") {
    if (order.paymentStatus !== "PAID") {
      await prisma.$transaction([
        prisma.order.update({ where: { id: order.id }, data: { status: "CONFIRMED", paymentStatus: "PAID" } }),
        prisma.payment.upsert({
          where: { orderId: order.id },
          update: { status: "PAID", providerTxId: payload.transaction_id, rawPayload: payload as unknown as object },
          create: { orderId: order.id, provider: "UZUM_BANK", providerTxId: payload.transaction_id, amount: order.total, status: "PAID", rawPayload: payload as unknown as object },
        }),
        prisma.orderStatusHistory.create({ data: { orderId: order.id, status: "CONFIRMED", comment: "Оплата подтверждена Uzum Bank" } }),
      ]);
      await enqueueOrderProcessing({ kind: "post-payment", orderId: order.id });
      logger.info({ orderId: order.id }, "Uzum Bank: платёж подтверждён");
    }
  } else {
    await prisma.$transaction([
      prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } }),
      prisma.orderStatusHistory.create({ data: { orderId: order.id, status: order.status, comment: `Оплата Uzum Bank не прошла: ${payload.status}` } }),
    ]);
  }

  return NextResponse.json({ ok: true });
}
