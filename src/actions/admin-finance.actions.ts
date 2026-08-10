"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSuperAdmin } from "@/lib/require-role";
import type { ActionResult } from "./auth.actions";

export async function processPayout(payoutId: string, approve: boolean): Promise<ActionResult> {
  const actor = await requireAdmin();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  const payout = await prisma.payout.findUnique({ where: { id: payoutId }, include: { seller: true } });
  if (!payout) return { success: false, error: "Заявка не найдена" };
  if (payout.status !== "REQUESTED") return { success: false, error: "Заявка уже обработана" };

  if (approve) {
    if (Number(payout.amount) > Number(payout.seller.balance)) {
      return { success: false, error: "Недостаточно средств на балансе продавца" };
    }
    await prisma.$transaction([
      prisma.payout.update({ where: { id: payoutId }, data: { status: "PAID", processedAt: new Date() } }),
      prisma.sellerProfile.update({ where: { id: payout.sellerId }, data: { balance: { decrement: payout.amount } } }),
      prisma.transaction.create({ data: { sellerId: payout.sellerId, type: "payout", amount: -Number(payout.amount), description: "Выплата на карту" } }),
      prisma.adminAuditLog.create({ data: { actorId: actor.id, action: "payout.approve", entityType: "Payout", entityId: payoutId } }),
    ]);
  } else {
    await prisma.$transaction([
      prisma.payout.update({ where: { id: payoutId }, data: { status: "REJECTED", processedAt: new Date() } }),
      prisma.adminAuditLog.create({ data: { actorId: actor.id, action: "payout.reject", entityType: "Payout", entityId: payoutId } }),
    ]);
  }

  revalidatePath("/admin/finance");
  return { success: true, data: undefined };
}

const settingsSchema = z.object({
  siteName: z.string().min(2),
  contactEmail: z.string().email(),
  contactPhone: z.string().min(9),
  defaultCommissionRate: z.number().min(0).max(1),
  freeDeliveryThreshold: z.number().min(0),
  autoApproveProducts: z.boolean(),
  autoApproveReviews: z.boolean(),
});

export async function updatePlatformSettings(input: z.infer<typeof settingsSchema>): Promise<ActionResult> {
  const actor = await requireSuperAdmin();
  if (!actor) return { success: false, error: "Недостаточно прав. Требуется роль SUPER_ADMIN." };

  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Проверьте форму" };

  await prisma.$transaction([
    prisma.platformSettings.upsert({ where: { id: "singleton" }, update: parsed.data, create: { id: "singleton", ...parsed.data } }),
    prisma.adminAuditLog.create({ data: { actorId: actor.id, action: "settings.update", entityType: "PlatformSettings", entityId: "singleton" } }),
  ]);

  revalidatePath("/admin/settings");
  return { success: true, data: undefined };
}
