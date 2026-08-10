import crypto from "node:crypto";
import type { PaymentProvider, CreatePaymentParams, CreatePaymentResult } from "./types";

/**
 * Uzum Bank Merchant API (эквайринг + Uzum Nasiya — рассрочка, п.5.5 ТЗ).
 * Протокол ближе к классическому REST + HMAC-подписи запроса/вебхука,
 * в отличие от Click (MD5 query-подпись) и Payme (JSON-RPC + Basic Auth) —
 * реализация нарочно изолирована в своём классе, чтобы разница протоколов
 * не просачивалась выше уровня PaymentProvider.
 */

const UZUM_BANK_API_BASE = process.env.UZUM_BANK_API_BASE_URL ?? "https://merchant.apelsin.uz/api";

class UzumBankProvider implements PaymentProvider {
  private get merchantId() {
    return process.env.UZUM_BANK_MERCHANT_ID ?? "";
  }
  private get secretKey() {
    return process.env.UZUM_BANK_SECRET_KEY ?? "";
  }

  private sign(payload: string): string {
    return crypto.createHmac("sha256", this.secretKey).update(payload).digest("hex");
  }

  async createPayment(params: CreatePaymentParams): Promise<CreatePaymentResult> {
    const body = {
      merchant_id: this.merchantId,
      order_id: params.orderId,
      amount: Math.round(params.amount * 100), // тийины
      return_url: params.returnUrl,
    };
    const signature = this.sign(JSON.stringify(body));

    const response = await fetch(`${UZUM_BANK_API_BASE}/v1/payments/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Signature": signature,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Uzum Bank createPayment failed: ${response.status} ${await response.text()}`);
    }

    const data = (await response.json()) as { payment_url: string; transaction_id: string };
    return { redirectUrl: data.payment_url, providerTxId: data.transaction_id };
  }

  verifyWebhookSignature(payload: unknown, signature: string | null): boolean {
    if (!signature) return false;
    const expected = this.sign(JSON.stringify(payload));
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature.padEnd(expected.length, "0")));
  }

  /**
   * Расчёт графика рассрочки (Uzum Nasiya) — используется на странице товара
   * (п.5.3: "цена в рассрочку") и в checkout при выборе рассрочки.
   */
  calculateInstallmentSchedule(amount: number, months: number): { monthlyPayment: number; totalOverpayment: number } {
    // Комиссия банка за рассрочку в этой интеграции покрывается продавцом
    // (стандартная модель Uzum Nasiya) — для покупателя переплаты нет.
    const monthlyPayment = Math.ceil(amount / months);
    return { monthlyPayment, totalOverpayment: 0 };
  }
}

export const uzumBankProvider = new UzumBankProvider();
