import { redis } from "@/lib/redis";
import { logger } from "@/lib/logger";

const ESKIZ_BASE_URL = process.env.ESKIZ_BASE_URL ?? "https://notify.eskiz.uz/api";
const TOKEN_CACHE_KEY = "eskiz:auth_token";
// Eskiz выдаёт токен на 30 дней — обновляем заранее, с запасом
const TOKEN_TTL_SECONDS = 25 * 24 * 60 * 60;

/**
 * Eskiz.uz требует Bearer-токен, получаемый через email+пароль (secret code).
 * Токен живёт долго, поэтому кэшируем его в Redis, чтобы не логиниться на
 * каждую отправку SMS.
 */
async function getAuthToken(): Promise<string> {
  const cached = await redis.get(TOKEN_CACHE_KEY);
  if (cached) return cached;

  const response = await fetch(`${ESKIZ_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ESKIZ_EMAIL,
      password: process.env.ESKIZ_SECRET_CODE,
    }),
  });

  if (!response.ok) {
    throw new Error(`Eskiz auth failed: ${response.status} ${await response.text()}`);
  }

  const data = (await response.json()) as { data: { token: string } };
  await redis.set(TOKEN_CACHE_KEY, data.data.token, "EX", TOKEN_TTL_SECONDS);
  return data.data.token;
}

/**
 * Отправляет SMS через Eskiz.uz. В dev-режиме без реальных ключей — логирует
 * код вместо отправки, чтобы можно было тестировать OTP-флоу локально.
 */
export async function sendSms(phone: string, message: string): Promise<void> {
  if (!process.env.ESKIZ_EMAIL || !process.env.ESKIZ_SECRET_CODE) {
    logger.warn({ phone, message }, "ESKIZ не сконфигурирован — SMS выведено в лог (dev-режим)");
    return;
  }

  const token = await getAuthToken();
  const normalizedPhone = phone.replace(/\D/g, "");

  const response = await fetch(`${ESKIZ_BASE_URL}/message/sms/send`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      mobile_phone: normalizedPhone,
      message,
      from: process.env.ESKIZ_FROM ?? "4546",
    }),
  });

  if (!response.ok) {
    // Токен мог протухнуть раньше TTL — сбрасываем кэш для следующей попытки
    if (response.status === 401) {
      await redis.del(TOKEN_CACHE_KEY);
    }
    const errorText = await response.text();
    logger.error({ phone: normalizedPhone, status: response.status, errorText }, "Ошибка отправки SMS через Eskiz");
    throw new Error("Не удалось отправить SMS");
  }
}

export function otpMessage(code: string): string {
  return `Ваш код подтверждения для Uzum Market Clone: ${code}. Никому не сообщайте этот код.`;
}
