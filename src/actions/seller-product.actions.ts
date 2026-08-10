"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getSellerProfileByUserId } from "@/lib/data/seller";
import { enqueueSearchSync } from "@/lib/queue";
import type { ActionResult } from "./auth.actions";

const variantSchema = z.object({
  id: z.string().optional(), // присутствует при редактировании существующего варианта
  sku: z.string().min(1, "SKU обязателен"),
  name: z.string().optional(),
  price: z.number().positive("Цена должна быть больше нуля"),
  compareAtPrice: z.number().positive().optional(),
  installmentMonths: z.number().int().positive().optional(),
  stock: z.number().int().min(0),
  attributes: z.record(z.string(), z.string()).optional(),
});

const productFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "Название должно содержать минимум 3 символа"),
  categoryId: z.string().min(1, "Выберите категорию"),
  brandId: z.string().optional(),
  description: z.string().max(5000).optional(),
  shortDescription: z.string().max(300).optional(),
  isOriginal: z.boolean().default(false),
  imageUrls: z.array(z.string().url()).min(1, "Добавьте хотя бы одно изображение"),
  variants: z.array(variantSchema).min(1, "Добавьте хотя бы один вариант товара"),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9а-яё\s-]/gi, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") +
    "-" +
    Math.random().toString(36).slice(2, 7)
  );
}

class ProductNotFoundError extends Error {}

/**
 * Создание и редактирование намеренно в одном Server Action: форма товара
 * одна и та же (см. ProductForm), различие только в наличии input.id.
 * Продавцы не могут публиковать товар напрямую — любое создание/изменение
 * уходит в PENDING_MODERATION, если только PlatformSettings.autoApproveProducts
 * не включена администратором (см. п.7.14).
 */
export async function upsertProduct(input: ProductFormInput): Promise<ActionResult<{ productId: string }>> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Не авторизован" };

  const seller = await getSellerProfileByUserId(session.user.id);
  if (!seller || seller.status !== "APPROVED") {
    return { success: false, error: "Ваш аккаунт продавца ещё не одобрен" };
  }

  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Проверьте форму" };
  }
  const data = parsed.data;

  const settings = await prisma.platformSettings.findUnique({ where: { id: "singleton" } });
  const nextStatus = settings?.autoApproveProducts ? "PUBLISHED" : "PENDING_MODERATION";

  // Если товар редактируется и уже был опубликован, любое изменение
  // отправляет его обратно на модерацию — иначе продавец мог бы обойти
  // модерацию правкой уже одобренного товара.
  //
  // Всё ниже раньше выполнялось серией независимых запросов вне транзакции
  // (баг, найденный при ревью): если, например, удаление старых изображений
  // проходило, а создание нового варианта падало на невалидных данных,
  // товар оставался без единого изображения. Оборачиваем всю мутацию в
  // одну транзакцию — либо применяется целиком, либо не применяется вовсе.
  let productId: string;

  try {
    productId = await prisma.$transaction(async (tx) => {
      let id: string;

      if (data.id) {
        const existing = await tx.product.findFirst({ where: { id: data.id, sellerId: seller.id } });
        if (!existing) throw new ProductNotFoundError();

        const updated = await tx.product.update({
          where: { id: data.id },
          data: {
            name: data.name,
            categoryId: data.categoryId,
            brandId: data.brandId || null,
            description: data.description,
            shortDescription: data.shortDescription,
            isOriginal: data.isOriginal,
            status: nextStatus,
          },
        });
        id = updated.id;

        // Полная синхронизация вариантов/изображений: проще и надёжнее
        // удалить и пересоздать, чем писать diff-логику для формы с
        // произвольным количеством добавленных/удалённых элементов.
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productVariant.deleteMany({
          where: { productId: id, id: { notIn: data.variants.filter((v) => v.id).map((v) => v.id!) } },
        });
      } else {
        const created = await tx.product.create({
          data: {
            name: data.name,
            slug: slugify(data.name),
            categoryId: data.categoryId,
            sellerId: seller.id,
            brandId: data.brandId || null,
            description: data.description,
            shortDescription: data.shortDescription,
            isOriginal: data.isOriginal,
            status: nextStatus,
          },
        });
        id = created.id;
      }

      await tx.productImage.createMany({
        data: data.imageUrls.map((url, i) => ({ productId: id, url, position: i, isMain: i === 0 })),
      });

      for (const variant of data.variants) {
        const variantData = {
          sku: variant.sku,
          name: variant.name,
          price: variant.price,
          compareAtPrice: variant.compareAtPrice,
          installmentMonths: variant.installmentMonths,
          installmentPrice: variant.installmentMonths ? Math.ceil(variant.price / variant.installmentMonths) : null,
          stock: variant.stock,
          attributes: variant.attributes,
        };

        if (variant.id) {
          await tx.productVariant.update({ where: { id: variant.id }, data: variantData });
        } else {
          await tx.productVariant.create({ data: { ...variantData, productId: id } });
        }
      }

      return id;
    });
  } catch (err) {
    if (err instanceof ProductNotFoundError) {
      return { success: false, error: "Товар не найден" };
    }
    // Наиболее вероятная причина здесь — дубликат SKU (unique constraint на
    // ProductVariant.sku): даём понятное сообщение вместо технической ошибки Prisma.
    return { success: false, error: "Не удалось сохранить товар. Проверьте, что SKU вариантов уникальны." };
  }

  if (nextStatus === "PUBLISHED") {
    await enqueueSearchSync({ kind: "upsert-product", productId });
  }

  revalidatePath("/seller/products");
  return { success: true, data: { productId } };
}

export async function deleteProduct(productId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Не авторизован" };

  const seller = await getSellerProfileByUserId(session.user.id);
  if (!seller) return { success: false, error: "Не авторизован" };

  await prisma.product.deleteMany({ where: { id: productId, sellerId: seller.id } });
  await enqueueSearchSync({ kind: "delete-product", productId });

  revalidatePath("/seller/products");
  return { success: true, data: undefined };
}

export async function archiveProduct(productId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Не авторизован" };

  const seller = await getSellerProfileByUserId(session.user.id);
  if (!seller) return { success: false, error: "Не авторизован" };

  await prisma.product.updateMany({ where: { id: productId, sellerId: seller.id }, data: { status: "ARCHIVED" } });
  await enqueueSearchSync({ kind: "delete-product", productId });

  revalidatePath("/seller/products");
  return { success: true, data: undefined };
}
