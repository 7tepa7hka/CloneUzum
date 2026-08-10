import { prisma } from "@/lib/prisma";
import { sendSms, otpMessage } from "@/lib/sms";
import { rateLimit } from "@/lib/redis";

const OTP_LENGTH = 6;
const OTP_TTL_MINUTES = 5;
const MAX_ATTEMPTS = 5;

function generateCode(): string {
  return Math.floor(Math.random() * 10 ** OTP_LENGTH)
    .toString()
    .padStart(OTP_LENGTH, "0");
}

export type OtpPurpose = "register" | "login" | "reset_password";

export class OtpRateLimitError extends Error {}
export class OtpInvalidError extends Error {}
export class OtpExpiredError extends Error {}
export class OtpTooManyAttemptsError extends Error {}

/**
 * Запрашивает новый OTP-код. Rate limit: не чаще 1 SMS в 60 секунд на номер,
 * чтобы защититься от спам-атак, съедающих баланс Eskiz (п.11 — Rate Limiting).
 */
export async function requestOtp(phone: string, purpose: OtpPurpose): Promise<void> {
  const { allowed } = await rateLimit("otp_request", phone, 1, 60);
  if (!allowed) {
    throw new OtpRateLimitError("Повторный запрос кода возможен через минуту");
  }

  const code = generateCode();
  await prisma.otpCode.create({
    data: {
      phone,
      code,
      purpose,
      expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
    },
  });

  await sendSms(phone, otpMessage(code));
}

/**
 * Проверяет код. Считает попытки на конкретной записи OTP, чтобы бесконечный
 * перебор одного и того же кода не проходил (max 5 попыток).
 */
export async function verifyOtp(phone: string, purpose: OtpPurpose, code: string): Promise<void> {
  const otp = await prisma.otpCode.findFirst({
    where: { phone, purpose, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (!otp) {
    throw new OtpInvalidError("Код не найден. Запросите новый код.");
  }

  if (otp.expiresAt < new Date()) {
    throw new OtpExpiredError("Срок действия кода истёк. Запросите новый код.");
  }

  if (otp.attempts >= MAX_ATTEMPTS) {
    throw new OtpTooManyAttemptsError("Превышено число попыток. Запросите новый код.");
  }

  if (otp.code !== code) {
    await prisma.otpCode.update({
      where: { id: otp.id },
      data: { attempts: { increment: 1 } },
    });
    throw new OtpInvalidError("Неверный код");
  }

  await prisma.otpCode.update({
    where: { id: otp.id },
    data: { consumedAt: new Date() },
  });
}
