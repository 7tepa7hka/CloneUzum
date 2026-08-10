"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import type { ActionResult } from "./auth.actions";

const GUEST_CART_COOKIE = "guest_cart_id";

/**
 * Резолвит текущую корзину: у авторизованного пользователя — по userId
 * (создаётся при первом обращении), у гостя — по cookie с id сессии.
 * Единая точка, чтобы add/update/remove не дублировали эту развилку.
 */
async function resolveCart() {
  const session = await auth();
  const cookieStore = await cookies();

  if (session?.user) {
    return prisma.cart.upsert({
      where: { userId: session.user.id },
      update: {},
      create: { userId: session.user.id },
    });
  }

  let guestCartId = cookieStore.get(GUEST_CART_COOKIE)?.value;
  if (!guestCartId) {
    guestCartId = nanoid();
    cookieStore.set(GUEST_CART_COOKIE, guestCartId, { maxAge: 60 * 60 * 24 * 30, path: "/", sameSite: "lax" });
  }

  return prisma.cart.upsert({
    where: { sessionId: guestCartId },
    update: {},
    create: { sessionId: guestCartId },
  });
}

export async function addToCart(variantId: string, quantity = 1): Promise<ActionResult<{ cartItemCount: number }>> {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant || !variant.isActive) {
    return { success: false, error: "Товар недоступен" };
  }
  if (variant.stock < quantity) {
    return { success: false, error: "Недостаточно товара на складе" };
  }

  const cart = await resolveCart();

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  });

  if (existing) {
    const newQuantity = Math.min(existing.quantity + quantity, variant.stock);
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: newQuantity } });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId: variant.productId, variantId, quantity, priceAtAdd: variant.price },
    });
  }

  const itemCount = await prisma.cartItem.aggregate({ where: { cartId: cart.id }, _sum: { quantity: true } });

  revalidatePath("/cart");
  return { success: true, data: { cartItemCount: itemCount._sum.quantity ?? 0 } };
}

export async function updateCartItemQuantity(cartItemId: string, quantity: number): Promise<ActionResult> {
  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: cartItemId } });
    revalidatePath("/cart");
    return { success: true, data: undefined };
  }

  const item = await prisma.cartItem.findUnique({ where: { id: cartItemId }, include: { variant: true } });
  if (!item) return { success: false, error: "Товар не найден в корзине" };

  await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity: Math.min(quantity, item.variant.stock) },
  });

  revalidatePath("/cart");
  return { success: true, data: undefined };
}

export async function removeCartItem(cartItemId: string): Promise<ActionResult> {
  await prisma.cartItem.delete({ where: { id: cartItemId } });
  revalidatePath("/cart");
  return { success: true, data: undefined };
}
