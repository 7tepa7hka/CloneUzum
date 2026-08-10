import { describe, it, expect, beforeAll } from "vitest";
import crypto from "node:crypto";
import { verifyTelegramAuth, type TelegramAuthPayload } from "@/lib/telegram-auth";

const BOT_TOKEN = "123456:test-bot-token";

function signPayload(payload: Omit<TelegramAuthPayload, "hash">): string {
  const dataCheckString = Object.keys(payload)
    .sort()
    .map((key) => `${key}=${payload[key as keyof typeof payload]}`)
    .join("\n");
  const secretKey = crypto.createHash("sha256").update(BOT_TOKEN).digest();
  return crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");
}

beforeAll(() => {
  process.env.AUTH_TELEGRAM_BOT_TOKEN = BOT_TOKEN;
});

describe("verifyTelegramAuth", () => {
  it("принимает корректно подписанные и свежие данные", () => {
    const base = { id: 12345, first_name: "Дилшод", auth_date: Math.floor(Date.now() / 1000) };
    const hash = signPayload(base);
    expect(verifyTelegramAuth({ ...base, hash })).toBe(true);
  });

  it("отклоняет данные с неверной подписью", () => {
    const base = { id: 12345, first_name: "Дилшод", auth_date: Math.floor(Date.now() / 1000) };
    expect(verifyTelegramAuth({ ...base, hash: "invalid-hash" })).toBe(false);
  });

  it("отклоняет протухшие данные (auth_date старше 5 минут)", () => {
    const base = { id: 12345, first_name: "Дилшод", auth_date: Math.floor(Date.now() / 1000) - 60 * 10 };
    const hash = signPayload(base);
    expect(verifyTelegramAuth({ ...base, hash })).toBe(false);
  });

  it("отклоняет, если подпись была посчитана для других данных (подмена имени)", () => {
    const base = { id: 12345, first_name: "Дилшод", auth_date: Math.floor(Date.now() / 1000) };
    const hash = signPayload(base);
    expect(verifyTelegramAuth({ ...base, first_name: "Взломщик", hash })).toBe(false);
  });
});
