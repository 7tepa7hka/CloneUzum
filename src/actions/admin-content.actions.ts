"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireModerator } from "@/lib/require-role";
import type { ActionResult } from "./auth.actions";
import type { BannerPosition } from "@prisma/client";

// ---- Бренды ----

const brandSchema = z.object({ id: z.string().optional(), name: z.string().min(2), slug: z.string().min(2), logo: z.string().url().optional() });

export async function upsertBrand(input: z.infer<typeof brandSchema>): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  const parsed = brandSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Проверьте форму" };

  if (parsed.data.id) {
    await prisma.brand.update({ where: { id: parsed.data.id }, data: { name: parsed.data.name, slug: parsed.data.slug, logo: parsed.data.logo } });
  } else {
    await prisma.brand.create({ data: { name: parsed.data.name, slug: parsed.data.slug, logo: parsed.data.logo } });
  }

  revalidatePath("/admin/brands");
  return { success: true, data: undefined };
}

export async function deleteBrand(brandId: string): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  await prisma.brand.update({ where: { id: brandId }, data: { isActive: false } });
  revalidatePath("/admin/brands");
  return { success: true, data: undefined };
}

// ---- Баннеры ----

const bannerSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2),
  image: z.string().url(),
  link: z.string().optional(),
  position: z.enum(["HOME_MAIN", "HOME_SECONDARY", "CATEGORY"]),
  priority: z.number().int().default(0),
});

export async function upsertBanner(input: z.infer<typeof bannerSchema>): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  const parsed = bannerSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Проверьте форму" };
  const data = parsed.data;

  const payload = { title: data.title, image: data.image, link: data.link || null, position: data.position as BannerPosition, priority: data.priority };

  if (data.id) {
    await prisma.banner.update({ where: { id: data.id }, data: payload });
  } else {
    await prisma.banner.create({ data: payload });
  }

  revalidatePath("/admin/banners");
  return { success: true, data: undefined };
}

export async function deleteBanner(bannerId: string): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  await prisma.banner.delete({ where: { id: bannerId } });
  revalidatePath("/admin/banners");
  return { success: true, data: undefined };
}

export async function toggleBannerActive(bannerId: string, isActive: boolean): Promise<ActionResult> {
  const actor = await requireModerator();
  if (!actor) return { success: false, error: "Недостаточно прав" };

  await prisma.banner.update({ where: { id: bannerId }, data: { isActive } });
  revalidatePath("/admin/banners");
  return { success: true, data: undefined };
}
