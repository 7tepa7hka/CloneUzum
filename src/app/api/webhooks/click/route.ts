import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clickProvider, CLICK_ERROR, buildClickResponse, type ClickWebhookPayload } from "@/lib/payments/click";
import { enqueueOrderProcessing } from "@/lib/queue";
import { logger } from "@/lib/logger";

/**
 * Click.uz шлёт application/x-www-form-urlencoded. Два запроса на один
 * платёж: Prepare (action=0, резервирует платёж), затем Complete (action=1,
 * подтверждает списание). Ответ ДОЛЖЕН быть JSON строго по их контракту —
 * иначе Click ретраит запрос и в итоге помечает мерчанта как нестабильный.
 */
export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const payload = Object.fromEntries(formData.entries()) as unknown as ClickWebhookPayload;

  if (!clickProvider.verifyWebhookSignature(payload, null)) {
    return NextResponse.json(buildClickResponse({ clickTransId: payload.click_trans_id, merchantTransId: payload.merchant_trans_id, error: CLICK_ERROR.SIGN_CHECK_FAILED }));
  }

  const order = await prisma.order.findUnique({ where: { id: payload.merchant_trans_id }, include: { payment: true } });
  if (!order) {
    return NextResponse.json(buildClickResponse({ clickTransId: payload.click_trans_id, merchantTransId: payload.merchant_trans_id, error: CLICK_ERROR.USER_NOT_FOUND }));
  }

  if (Number(payload.amount) !== Number(order.total)) {
    return NextResponse.json(buildClickResponse({ clickTransId: payload.click_trans_id, merchantTransId: payload.merchant_trans_id, error: CLICK_ERROR.INVALID_AMOUNT }));
  }

  if (payload.action === "0") {
    // Prepare — просто подтверждаем, что заказ существует и сумма верна.
    // merchant_prepare_id используем как id заказа — Click вернёт его же в Complete.
    return NextResponse.json(
      buildClickResponse({
        clickTransId: payload.click_trans_id,
        merchantTransId: payload.merchant_trans_id,
        merchantPrepareId: order.id,
        error: CLICK_ERROR.SUCCESS,
      })
    );
  }

  if (payload.action === "1") {
    if (order.paymentStatus === "PAID") {
      return NextResponse.json(buildClickResponse({ clickTransId: payload.click_trans_id, merchantTransId: payload.merchant_trans_id, error: CLICK_ERROR.ALREADY_PAID }));
    }

    await prisma.$transaction([
      prisma.order.update({ where: { id: order.id }, data: { status: "CONFIRMED", paymentStatus: "PAID" } }),
      prisma.payment.upsert({
        where: { orderId: order.id },
        update: { status: "PAID", providerTxId: payload.click_trans_id, rawPayload: payload as unknown as object },
        create: { orderId: order.id, provider: "CLICK", providerTxId: payload.click_trans_id, amount: order.total, status: "PAID", rawPayload: payload as unknown as object },
      }),
      prisma.orderStatusHistory.create({ data: { orderId: order.id, status: "CONFIRMED", comment: "Оплата подтверждена Click" } }),
    ]);

    await enqueueOrderProcessing({ kind: "post-payment", orderId: order.id });
    logger.info({ orderId: order.id }, "Click: платёж подтверждён");

    return NextResponse.json(
      buildClickResponse({ clickTransId: payload.click_trans_id, merchantTransId: payload.merchant_trans_id, merchantPrepareId: order.id, error: CLICK_ERROR.SUCCESS })
    );
  }

  return NextResponse.json(buildClickResponse({ clickTransId: payload.click_trans_id, merchantTransId: payload.merchant_trans_id, error: CLICK_ERROR.ACTION_NOT_FOUND }));
}
