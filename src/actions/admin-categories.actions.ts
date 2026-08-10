"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { invalidateCategoryTreeCache } from "@/lib/data/categories";
import { requireModerator } from "@/lib/require-role";
import type { ActionResult } from "./auth.actions";

const categorySchema = z.object({
  id: z.string().optional(),
  nameRu: z.string().min(2),
  nameUz: z.string().min(2),
  nameEn: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Только латиница, цифры и дефис"),
  parentId: z.string().optional(),
  icon: z.string().optional(),
  isFeatured: z.boolean().default(false),
  position: z.number().int().default(0),
});

export async function upsertCategory(input: z.infer<typeof categorySchema>): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Проверьте форму" };
  const data = parsed.data;

  const payload = {
    name: { ru: data.nameRu, uz: data.nameUz, en: data.nameEn },
    slug: data.slug,
    parentId: data.parentId || null,
    icon: data.icon || null,
    isFeatured: data.isFeatured,
    position: data.position,
  };

  if (data.id) {
    await prisma.category.update({ where: { id: data.id }, data: payload });
  } else {
    await prisma.category.create({ data: payload });
  }

  await invalidateCategoryTreeCache();
  revalidatePath("/admin/categories");
  return { success: true, data: undefined };
}

export async function deleteCategory(categoryId: string): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  const childCount = await prisma.category.count({ where: { parentId: categoryId } });
  if (childCount > 0) return { success: false, error: "Сначала удалите или перенесите подкатегории" };

  const productCount = await prisma.product.count({ where: { categoryId } });
  if (productCount > 0) return { success: false, error: "В категории есть товары — сначала перенесите их в другую категорию" };

  await prisma.category.delete({ where: { id: categoryId } });
  await invalidateCategoryTreeCache();
  revalidatePath("/admin/categories");
  return { success: true, data: undefined };
}
