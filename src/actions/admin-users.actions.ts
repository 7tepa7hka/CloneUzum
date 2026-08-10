"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-role";
import type { ActionResult } from "./auth.actions";

export async function toggleUserBlock(userId: string): Promise<ActionResult<{ status: string }>> {
  const actor = await requireAdmin();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { success: false, error: "Пользователь не найден" };
  if (user.role === "SUPER_ADMIN") return { success: false, error: "Нельзя заблокировать супер-администратора" };

  const nextStatus = user.status === "BLOCKED" ? "ACTIVE" : "BLOCKED";
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { status: nextStatus } }),
    prisma.adminAuditLog.create({ data: { actorId: actor.id, action: nextStatus === "BLOCKED" ? "user.block" : "user.unblock", entityType: "User", entityId: userId } }),
  ]);

  revalidatePath("/admin/users");
  return { success: true, data: { status: nextStatus } };
}
