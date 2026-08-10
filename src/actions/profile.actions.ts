"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import type { ActionResult } from "./auth.actions";

const profileSchema = z.object({
  name: z.string().min(2, "Имя должно содержать минимум 2 символа").max(100),
  email: z.string().email("Некорректный email").optional().or(z.literal("")),
});

export async function updateProfile(input: z.infer<typeof profileSchema>): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Не авторизован" };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Проверьте данные" };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name: parsed.data.name, email: parsed.data.email || null },
  });

  revalidatePath("/account");
  return { success: true, data: undefined };
}
