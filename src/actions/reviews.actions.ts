"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import type { ActionResult } from "./auth.actions";

const reviewSchema = z.object({
  productId: z.string(),
  productSlug: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().max(2000).optional(),
  pros: z.string().max(500).optional(),
  cons: z.string().max(500).optional(),
  images: z.array(z.string().url()).max(5).optional(),
});

export async function submitReview(input: z.infer<typeof reviewSchema>): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Войдите, чтобы оставить отзыв" };
  }

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Проверьте правильность заполнения формы" };
  }

  const existing = await prisma.review.findFirst({
    where: { userId: session.user.id, productId: parsed.data.productId },
  });
  if (existing) {
    return { success: false, error: "Вы уже оставили отзыв на этот товар" };
  }

  // Отзыв считается "проверенной покупкой", если у пользователя есть
  // доставленная позиция заказа с этим товаром — это определяет бейдж
  // "Проверенная покупка" в UI (п.5.4), а не блокирует написание отзыва
  // в принципе (площадка разрешает отзывы без покупки, как Ozon/Uzum).
  const verifiedOrderItem = await prisma.orderItem.findFirst({
    where: { productId: parsed.data.productId, order: { userId: session.user.id }, status: "DELIVERED" },
  });

  try {
    await prisma.review.create({
      data: {
        userId: session.user.id,
        productId: parsed.data.productId,
        orderItemId: verifiedOrderItem?.id,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        pros: parsed.data.pros,
        cons: parsed.data.cons,
        images: parsed.data.images ?? [],
        isVerifiedPurchase: !!verifiedOrderItem,
        // Автопубликация зависит от настройки платформы (autoApproveReviews,
        // п.7.14) — по умолчанию уходит на модерацию.
        status: "PENDING",
      },
    });
  } catch (err) {
    // @@unique([userId, productId]) в схеме — защита на уровне БД от гонки
    // "check-then-insert" выше (двойной клик / повторный submit до того,
    // как UI успел скрыть форму). Превращаем P2002 в понятное сообщение
    // вместо необработанного исключения Server Action.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { success: false, error: "Вы уже оставили отзыв на этот товар" };
    }
    throw err;
  }

  revalidatePath(`/product/${parsed.data.productSlug}`);
  return { success: true, data: undefined };
}

export async function markReviewHelpful(reviewId: string): Promise<ActionResult> {
  await prisma.review.update({ where: { id: reviewId }, data: { helpfulCount: { increment: 1 } } });
  return { success: true, data: undefined };
}
