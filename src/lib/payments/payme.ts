import type { PaymentProvider, CreatePaymentParams, CreatePaymentResult } from "./types";

/**
 * Payme.uz (Paycom) Merchant API.
 * Документация: https://developer.help.paycom.uz/
 *
 * Инициализация оплаты — не REST-запрос, а base64-закодированная строка
 * параметров, зашитая в URL перехода на checkout.paycom.uz.
 * Приём оплаты — Payme сам стучится к нам JSON-RPC методами
 * (CheckPerformTransaction → CreateTransaction → PerformTransaction),
 * авторизуясь Basic Auth заголовком "Paycom:{merchant_key}".
 */

const PAYME_CHECKOUT_BASE = "https://checkout.paycom.uz";

// Стандартные коды ошибок JSON-RPC, которые ожидает Payme
export const PAYME_ERROR = {
  INVALID_AMOUNT: -31001,
  TRANSACTION_NOT_FOUND: -31003,
  UNABLE_TO_PERFORM: -31008,
  ORDER_NOT_FOUND: -31050,
  ALREADY_DONE: -31060,
} as const;

class PaymeProvider implements PaymentProvider {
  private get merchantId() {
    return process.env.PAYME_MERCHANT_ID ?? "";
  }
  private get secretKey() {
    return process.env.PAYME_SECRET_KEY ?? "";
  }

  async createPayment(params: CreatePaymentParams): Promise<CreatePaymentResult> {
    // Payme работает в тийинах (1 сум = 100 тийин)
    const amountTiyin = Math.round(params.amount * 100);

    const raw = `m=${this.merchantId};ac.order_id=${params.orderId};a=${amountTiyin};c=${params.returnUrl}`;
    const encoded = Buffer.from(raw).toString("base64");

    return { redirectUrl: `${PAYME_CHECKOUT_BASE}/${encoded}` };
  }

  /**
   * Payme не подписывает JSON-RPC тело отдельной подписью — авторизация
   * идёт через заголовок Authorization: Basic base64("Paycom:" + secretKey).
   * Проверка происходит на уровне заголовка запроса, а не тела, поэтому
   * signature здесь — это сырое значение заголовка Authorization.
   */
  verifyWebhookSignature(_payload: unknown, signature: string | null): boolean {
    if (!signature?.startsWith("Basic ")) return false;
    const decoded = Buffer.from(signature.replace("Basic ", ""), "base64").toString("utf-8");
    return decoded === `Paycom:${this.secretKey}`;
  }
}

export const paymeProvider = new PaymeProvider();

// -----------------------------------------------------------------------------
// JSON-RPC контракты методов, которые Payme вызывает на нашем вебхук-эндпоинте
// (реализация обработчиков — на этапе checkout, здесь только типы протокола)
// -----------------------------------------------------------------------------

export interface PaymeRpcRequest<T = Record<string, unknown>> {
  id: number;
  method:
    | "CheckPerformTransaction"
    | "CreateTransaction"
    | "PerformTransaction"
    | "CancelTransaction"
    | "CheckTransaction"
    | "GetStatement";
  params: T;
}

export interface PaymeRpcSuccess<T = Record<string, unknown>> {
  id: number;
  result: T;
}

export interface PaymeRpcError {
  id: number;
  error: { code: number; message: Record<"ru" | "uz" | "en", string> };
}

export function paymeError(id: number, code: number, message: string): PaymeRpcError {
  return { id, error: { code, message: { ru: message, uz: message, en: message } } };
}
