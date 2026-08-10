import crypto from "node:crypto";
import type { PaymentProvider, CreatePaymentParams, CreatePaymentResult } from "./types";

/**
 * Click.uz Merchant API v2.
 * Документация: https://docs.click.uz/click-api-request/
 *
 * Флоу: пользователя редиректим на my.click.uz/services/pay с параметрами,
 * Click присылает нам два вебхука на наш эндпоинт (Prepare, затем Complete),
 * каждый подписан MD5-хэшем, который мы обязаны проверить.
 */

const CLICK_PAY_URL = "https://my.click.uz/services/pay";

// Коды ошибок, которые Click ожидает в ответе на вебхук
export const CLICK_ERROR = {
  SUCCESS: 0,
  SIGN_CHECK_FAILED: -1,
  INVALID_AMOUNT: -2,
  ACTION_NOT_FOUND: -3,
  ALREADY_PAID: -4,
  USER_NOT_FOUND: -5,
  TRANSACTION_NOT_FOUND: -6,
  FAILED_TO_UPDATE: -7,
  ERROR_IN_REQUEST: -8,
  TRANSACTION_CANCELLED: -9,
} as const;

export interface ClickWebhookPayload {
  click_trans_id: string;
  service_id: string;
  click_paydoc_id: string;
  merchant_trans_id: string; // наш orderId
  amount: string;
  action: "0" | "1"; // 0 = Prepare, 1 = Complete
  error: string;
  error_note: string;
  sign_time: string;
  sign_string: string;
}

class ClickProvider implements PaymentProvider {
  private get merchantId() {
    return process.env.CLICK_MERCHANT_ID ?? "";
  }
  private get serviceId() {
    return process.env.CLICK_SERVICE_ID ?? "";
  }
  private get secretKey() {
    return process.env.CLICK_SECRET_KEY ?? "";
  }

  async createPayment(params: CreatePaymentParams): Promise<CreatePaymentResult> {
    const url = new URL(CLICK_PAY_URL);
    url.searchParams.set("service_id", this.serviceId);
    url.searchParams.set("merchant_id", this.merchantId);
    url.searchParams.set("amount", params.amount.toFixed(2));
    url.searchParams.set("transaction_param", params.orderId);
    url.searchParams.set("return_url", params.returnUrl);

    return { redirectUrl: url.toString() };
  }

  /**
   * Подпись для Prepare (action=0): md5(click_trans_id + service_id + SECRET_KEY + merchant_trans_id + amount + action + sign_time)
   * Для Complete (action=1) в строку дополнительно добавляется merchant_prepare_id — см. computeCompleteSign.
   */
  verifyWebhookSignature(payload: unknown, _signature: string | null): boolean {
    const data = payload as ClickWebhookPayload;
    const expected = crypto
      .createHash("md5")
      .update(
        `${data.click_trans_id}${data.service_id}${this.secretKey}${data.merchant_trans_id}${data.amount}${data.action}${data.sign_time}`
      )
      .digest("hex");

    return expected === data.sign_string;
  }
}

export const clickProvider = new ClickProvider();

/**
 * Обрабатывает вебхук Click (вызывается из
 * src/app/api/webhooks/click/route.ts, который будет реализован на этапе
 * checkout — здесь только чистая доменная логика без Next.js специфики).
 */
export function buildClickResponse(params: {
  clickTransId: string;
  merchantTransId: string;
  merchantPrepareId?: string;
  error: number;
  errorNote?: string;
}) {
  return {
    click_trans_id: params.clickTransId,
    merchant_trans_id: params.merchantTransId,
    merchant_prepare_id: params.merchantPrepareId,
    error: params.error,
    error_note: params.errorNote ?? (params.error === CLICK_ERROR.SUCCESS ? "Success" : "Error"),
  };
}
