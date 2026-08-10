"use server";

import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import type { ActionResult } from "./auth.actions";

const sellerApplicationSchema = z.object({
  companyName: z.string().min(2, "Укажите название компании"),
  inn: z.string().min(9, "ИНН должен содержать минимум 9 цифр").max(14),
  contactPhone: z.string().min(9, "Укажите контактный телефон"),
  contactEmail: z.string().email("Некорректный email"),
  legalAddress: z.string().min(5, "Укажите юридический адрес"),
  description: z.string().max(1000).optional(),
  documentUrls: z.array(z.string().url()).min(1, "Прикрепите хотя бы один документ (например, свидетельство ИП/ООО)"),
});

export type SellerApplicationInput = z.infer<typeof sellerApplicationSchema>;

export async function applyAsSeller(input: SellerApplicationInput): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Войдите, чтобы подать заявку" };
  }

  const existing = await prisma.sellerProfile.findUnique({ where: { userId: session.user.id } });
  if (existing) {
    return { success: false, error: "Вы уже подавали заявку на регистрацию продавца" };
  }

  const parsed = sellerApplicationSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Проверьте форму" };
  }

  const existingInn = await prisma.sellerProfile.findUnique({ where: { inn: parsed.data.inn } });
  if (existingInn) {
    return { success: false, error: "Продавец с таким ИНН уже зарегистрирован" };
  }

  try {
    await prisma.$transaction([
      prisma.sellerProfile.create({
        data: {
          userId: session.user.id,
          companyName: parsed.data.companyName,
          inn: parsed.data.inn,
          contactPhone: parsed.data.contactPhone,
          contactEmail: parsed.data.contactEmail,
          legalAddress: parsed.data.legalAddress,
          description: parsed.data.description,
          status: "PENDING",
          documents: { create: parsed.data.documentUrls.map((url) => ({ type: "registration", fileUrl: url })) },
        },
      }),
      // Роль меняется сразу — так пользователь получает доступ в /seller и
      // видит статус заявки "на рассмотрении" там же, без отдельного экрана
      // ожидания вне кабинета. Полный функционал (добавление товаров и т.д.)
      // разблокируется только когда SellerProfile.status станет APPROVED
      // (см. src/app/(seller)/layout.tsx).
      prisma.user.update({ where: { id: session.user.id }, data: { role: "SELLER" } }),
    ]);
  } catch (err) {
    // userId и inn уникальны в схеме — если два запроса от одного
    // пользователя (двойной клик "Отправить") или два продавца с
    // одинаковым ИНН прошли проверку выше одновременно, БД отклонит
    // второй insert. Превращаем это в понятную ошибку вместо 500.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { success: false, error: "Заявка с такими данными уже существует" };
    }
    throw err;
  }

  return { success: true, data: undefined };
}
