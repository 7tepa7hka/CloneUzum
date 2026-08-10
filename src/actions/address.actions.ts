"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import type { ActionResult } from "./auth.actions";

const addressSchema = z.object({
  title: z.string().max(50).optional(),
  cityId: z.string(),
  street: z.string().min(2, "Укажите улицу"),
  house: z.string().min(1, "Укажите номер дома"),
  apartment: z.string().optional(),
  entrance: z.string().optional(),
  floor: z.string().optional(),
  comment: z.string().max(300).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  isDefault: z.boolean().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;

export async function createAddress(input: AddressInput): Promise<ActionResult<{ addressId: string }>> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Войдите, чтобы сохранить адрес" };

  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Проверьте адрес" };
  }

  if (parsed.data.isDefault) {
    await prisma.address.updateMany({ where: { userId: session.user.id }, data: { isDefault: false } });
  }

  const address = await prisma.address.create({
    data: { ...parsed.data, userId: session.user.id },
  });

  revalidatePath("/checkout");
  revalidatePath("/account/addresses");
  return { success: true, data: { addressId: address.id } };
}

export async function deleteAddress(addressId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Не авторизован" };

  await prisma.address.deleteMany({ where: { id: addressId, userId: session.user.id } });
  revalidatePath("/account/addresses");
  return { success: true, data: undefined };
}

export async function setDefaultAddress(addressId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Не авторизован" };

  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId: session.user.id }, data: { isDefault: false } }),
    prisma.address.updateMany({ where: { id: addressId, userId: session.user.id }, data: { isDefault: true } }),
  ]);

  revalidatePath("/account/addresses");
  return { success: true, data: undefined };
}
