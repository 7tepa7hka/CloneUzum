import crypto from "node:crypto";

/**
 * Telegram Login Widget подписывает данные пользователя HMAC-SHA256 ключом,
 * производным от токена бота. Без этой проверки любой мог бы прислать
 * произвольный telegram_id и залогиниться под чужим аккаунтом.
 * https://core.telegram.org/widgets/login#checking-authorization
 */
export interface TelegramAuthPayload {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

const MAX_AUTH_AGE_SECONDS = 60 * 5;

export function verifyTelegramAuth(payload: TelegramAuthPayload): boolean {
  const botToken = process.env.AUTH_TELEGRAM_BOT_TOKEN;
  if (!botToken) return false;

  const { hash, ...rest } = payload;

  const dataCheckString = Object.keys(rest)
    .sort()
    .map((key) => `${key}=${rest[key as keyof typeof rest]}`)
    .join("\n");

  const secretKey = crypto.createHash("sha256").update(botToken).digest();
  const computedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  const isSignatureValid = computedHash === hash;
  const isRecent = Date.now() / 1000 - payload.auth_date < MAX_AUTH_AGE_SECONDS;

  return isSignatureValid && isRecent;
}
