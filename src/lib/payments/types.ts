/**
 * Единый контракт, которому следуют все провайдеры (Click/Payme/Uzum Bank).
 * Checkout-флоу (п.5.5) работает с этим интерфейсом и не завязан на детали
 * конкретного API — переключение/добавление провайдера не требует правок
 * в Server Actions оформления заказа.
 */
export interface PaymentProvider {
  /** Формирует URL/данные для редиректа пользователя на оплату. */
  createPayment(params: CreatePaymentParams): Promise<CreatePaymentResult>;

  /** Проверяет подпись входящего вебхука перед доверием его данным. */
  verifyWebhookSignature(payload: unknown, signature: string | null): boolean;
}

export interface CreatePaymentParams {
  orderId: string;
  orderNumber: string;
  amount: number; // в тийинах/суммах — см. реализацию конкретного провайдера
  returnUrl: string;
}

export interface CreatePaymentResult {
  redirectUrl: string;
  providerTxId?: string;
}

export type WebhookOutcome =
  | { status: "paid"; orderId: string; providerTxId: string }
  | { status: "cancelled"; orderId: string; providerTxId: string }
  | { status: "pending"; orderId: string };
