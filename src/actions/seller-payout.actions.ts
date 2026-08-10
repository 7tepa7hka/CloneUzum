"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getSellerProfileByUserId } from "@/lib/data/seller";
import type { ActionResult } from "./auth.actions";

const payoutSchema = z.object({
  amount: z.number().positive("Сумма должна быть больше нуля"),
  cardNumber: z.string().min(16, "Укажите корректный номер карты").max(19),
  cardHolder: z.string().min(2, "Укажите имя владельца карты"),
});

export async function requestPayout(input: z.infer<typeof payoutSchema>): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Не авторизован" };

  const seller = await getSellerProfileByUserId(session.user.id);
  if (!seller) return { success: false, error: "Не авторизован" };

  const parsed = payoutSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Проверьте форму" };
  }

  if (parsed.data.amount > Number(seller.balance)) {
    return { success: false, error: "Сумма выплаты превышает доступный баланс" };
  }

  await prisma.payout.create({
    data: {
      sellerId: seller.id,
      amount: parsed.data.amount,
      status: "REQUESTED",
      requisites: { cardNumber: parsed.data.cardNumber, cardHolder: parsed.data.cardHolder },
    },
  });

  revalidatePath("/seller/finance");
  return { success: true, data: undefined };
}
