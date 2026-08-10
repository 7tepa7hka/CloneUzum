import { describe, it, expect, beforeAll } from "vitest";
import crypto from "node:crypto";

beforeAll(() => {
  process.env.CLICK_SECRET_KEY = "click_test_secret";
  process.env.PAYME_SECRET_KEY = "payme_test_secret";
  process.env.UZUM_BANK_SECRET_KEY = "uzum_test_secret";
});

describe("Click.uz webhook signature", () => {
  it("принимает корректно подписанный payload", async () => {
    const { clickProvider } = await import("@/lib/payments/click");

    const payload = {
      click_trans_id: "111",
      service_id: "222",
      click_paydoc_id: "333",
      merchant_trans_id: "order_1",
      amount: "50000.00",
      action: "0" as const,
      error: "0",
      error_note: "",
      sign_time: "2026-01-01 10:00:00",
      sign_string: "",
    };

    const expectedSign = crypto
      .createHash("md5")
      .update(`${payload.click_trans_id}${payload.service_id}click_test_secret${payload.merchant_trans_id}${payload.amount}${payload.action}${payload.sign_time}`)
      .digest("hex");

    expect(clickProvider.verifyWebhookSignature({ ...payload, sign_string: expectedSign }, null)).toBe(true);
  });

  it("отклоняет payload с неверной подписью", async () => {
    const { clickProvider } = await import("@/lib/payments/click");

    const payload = {
      click_trans_id: "111",
      service_id: "222",
      click_paydoc_id: "333",
      merchant_trans_id: "order_1",
      amount: "50000.00",
      action: "0" as const,
      error: "0",
      error_note: "",
      sign_time: "2026-01-01 10:00:00",
      sign_string: "tampered-signature",
    };

    expect(clickProvider.verifyWebhookSignature(payload, null)).toBe(false);
  });
});

describe("Payme webhook auth", () => {
  it("принимает корректный Basic Auth заголовок", async () => {
    const { paymeProvider } = await import("@/lib/payments/payme");
    const header = `Basic ${Buffer.from("Paycom:payme_test_secret").toString("base64")}`;
    expect(paymeProvider.verifyWebhookSignature({}, header)).toBe(true);
  });

  it("отклоняет неверный пароль", async () => {
    const { paymeProvider } = await import("@/lib/payments/payme");
    const header = `Basic ${Buffer.from("Paycom:wrong_password").toString("base64")}`;
    expect(paymeProvider.verifyWebhookSignature({}, header)).toBe(false);
  });

  it("отклоняет отсутствующий заголовок", async () => {
    const { paymeProvider } = await import("@/lib/payments/payme");
    expect(paymeProvider.verifyWebhookSignature({}, null)).toBe(false);
  });
});

describe("Uzum Bank webhook signature", () => {
  it("принимает корректную HMAC-подпись", async () => {
    const { uzumBankProvider } = await import("@/lib/payments/uzum-bank");
    const payload = { order_id: "order_1", transaction_id: "tx_1", status: "SUCCESS", amount: 5000000 };
    const signature = crypto.createHmac("sha256", "uzum_test_secret").update(JSON.stringify(payload)).digest("hex");

    expect(uzumBankProvider.verifyWebhookSignature(payload, signature)).toBe(true);
  });

  it("отклоняет payload без подписи", async () => {
    const { uzumBankProvider } = await import("@/lib/payments/uzum-bank");
    expect(uzumBankProvider.verifyWebhookSignature({ order_id: "order_1" }, null)).toBe(false);
  });
});
