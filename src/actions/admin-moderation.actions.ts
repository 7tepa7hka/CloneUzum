"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { enqueueSearchSync, enqueueEmail } from "@/lib/queue";
import { requireModerator } from "@/lib/require-role";
import type { ActionResult } from "./auth.actions";

async function logAdminAction(actorId: string, action: string, entityType: string, entityId: string, metadata?: object) {
  await prisma.adminAuditLog.create({ data: { actorId, action, entityType, entityId, metadata } });
}

export async function approveProduct(productId: string): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  await prisma.$transaction([
    prisma.product.update({ where: { id: productId }, data: { status: "PUBLISHED", rejectionReason: null } }),
    prisma.productModerationLog.create({ data: { productId, moderatorId: actor.id, action: "approved" } }),
  ]);

  await enqueueSearchSync({ kind: "upsert-product", productId });
  await logAdminAction(actor.id, "product.approve", "Product", productId);

  revalidatePath("/admin/moderation/products");
  return { success: true, data: undefined };
}

export async function rejectProduct(productId: string, reason: string): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };
  if (!reason.trim()) return { success: false, error: "Укажите причину отклонения" };

  await prisma.$transaction([
    prisma.product.update({ where: { id: productId }, data: { status: "REJECTED", rejectionReason: reason } }),
    prisma.productModerationLog.create({ data: { productId, moderatorId: actor.id, action: "rejected", comment: reason } }),
  ]);

  await logAdminAction(actor.id, "product.reject", "Product", productId, { reason });

  revalidatePath("/admin/moderation/products");
  return { success: true, data: undefined };
}

export async function approveSeller(sellerId: string): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  const seller = await prisma.sellerProfile.update({ where: { id: sellerId }, data: { status: "APPROVED", rejectionReason: null } });
  await logAdminAction(actor.id, "seller.approve", "SellerProfile", sellerId);

  if (seller.contactEmail) {
    await enqueueEmail({ kind: "seller-application-status", to: seller.contactEmail, approved: true, companyName: seller.companyName }).catch(() => undefined);
  }

  revalidatePath("/admin/moderation/sellers");
  return { success: true, data: undefined };
}

export async function rejectSeller(sellerId: string, reason: string): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };
  if (!reason.trim()) return { success: false, error: "Укажите причину отклонения" };

  const seller = await prisma.sellerProfile.update({ where: { id: sellerId }, data: { status: "REJECTED", rejectionReason: reason } });
  await logAdminAction(actor.id, "seller.reject", "SellerProfile", sellerId, { reason });

  if (seller.contactEmail) {
    await enqueueEmail({ kind: "seller-application-status", to: seller.contactEmail, approved: false, companyName: seller.companyName, reason }).catch(() => undefined);
  }

  revalidatePath("/admin/moderation/sellers");
  return { success: true, data: undefined };
}
