"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getSellerProfileByUserId } from "@/lib/data/seller";
import type { ActionResult } from "./auth.actions";

const settingsSchema = z.object({
  companyName: z.string().min(2),
  description: z.string().max(1000).optional(),
  contactPhone: z.string().min(9),
  contactEmail: z.string().email(),
  companyLogo: z.string().url().optional(),
});

export async function updateSellerSettings(input: z.infer<typeof settingsSchema>): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Не авторизован" };

  const seller = await getSellerProfileByUserId(session.user.id);
  if (!seller) return { success: false, error: "Не авторизован" };

  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Проверьте форму" };
  }

  await prisma.sellerProfile.update({ where: { id: seller.id }, data: parsed.data });
  revalidatePath("/seller/settings");
  return { success: true, data: undefined };
}
