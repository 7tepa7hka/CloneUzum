import { z } from "zod";

// Узбекские номера: +998 XX XXX-XX-XX
const phoneRegex = /^\+998\d{9}$/;

export const phoneSchema = z
  .string()
  .regex(phoneRegex, "Введите номер в формате +998XXXXXXXXX");

export const otpCodeSchema = z
  .string()
  .length(6, "Код должен содержать 6 цифр")
  .regex(/^\d+$/, "Код должен содержать только цифры");

export const registerSchema = z.object({
  phone: phoneSchema,
  name: z.string().min(2, "Имя должно содержать минимум 2 символа").max(100),
  email: z.string().email("Некорректный email").optional().or(z.literal("")),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Необходимо принять условия использования" }),
  }),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginWithPhoneSchema = z.object({
  phone: phoneSchema,
});
export type LoginWithPhoneInput = z.infer<typeof loginWithPhoneSchema>;

export const loginWithEmailSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(8, "Пароль должен содержать минимум 8 символов"),
});
export type LoginWithEmailInput = z.infer<typeof loginWithEmailSchema>;

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  code: otpCodeSchema,
});
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;

export const forgotPasswordSchema = z.object({
  identifier: z.string().min(1, "Введите телефон или email"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: z.string().min(8, "Пароль должен содержать минимум 8 символов"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });
