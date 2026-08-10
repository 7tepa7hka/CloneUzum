"use server";

import { prisma } from "@/lib/prisma";
import { requestOtp, OtpRateLimitError } from "@/lib/otp";
import { registerSchema, loginWithPhoneSchema, type RegisterInput, type LoginWithPhoneInput } from "@/schemas/auth.schema";

export type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

/**
 * Шаг 1 регистрации (п.5.7): проверяем, что телефон свободен, и отправляем
 * OTP. Пользователь фактически создаётся только на верификации кода
 * (см. auth.ts → phone-otp provider), чтобы не плодить "мёртвые" аккаунты
 * от тех, кто не подтвердил номер.
 */
export async function startRegistration(input: RegisterInput): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Проверьте правильность заполнения формы", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const existing = await prisma.user.findUnique({ where: { phone: parsed.data.phone } });
  if (existing?.phoneVerified) {
    return { success: false, error: "Пользователь с таким номером уже зарегистрирован" };
  }

  try {
    // Используем единый purpose "login" — авторизация Credentials-провайдера
    // (см. src/auth.ts, phone-otp) верифицирует код именно с этим purpose,
    // а регистрация по телефону технически и есть "первый вход" с апсертом
    // профиля до входа (ниже).
    await requestOtp(parsed.data.phone, "login");
  } catch (err) {
    if (err instanceof OtpRateLimitError) {
      return { success: false, error: err.message };
    }
    throw err;
  }

  // Сохраняем имя/email во временный профиль — досоздаётся при верификации кода.
  await prisma.user.upsert({
    where: { phone: parsed.data.phone },
    update: { name: parsed.data.name, email: parsed.data.email || null },
    create: {
      phone: parsed.data.phone,
      name: parsed.data.name,
      email: parsed.data.email || null,
      status: "PENDING_VERIFICATION",
    },
  });

  return { success: true, data: undefined };
}

/** Запрос OTP для входа (уже существующий пользователь). */
export async function requestLoginOtp(input: LoginWithPhoneInput): Promise<ActionResult> {
  const parsed = loginWithPhoneSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Введите корректный номер телефона" };
  }

  try {
    await requestOtp(parsed.data.phone, "login");
  } catch (err) {
    if (err instanceof OtpRateLimitError) {
      return { success: false, error: err.message };
    }
    throw err;
  }

  return { success: true, data: undefined };
}
