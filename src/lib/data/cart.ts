import { cookies } from "next/headers";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

const GUEST_CART_COOKIE = "guest_cart_id";
const FREE_DELIVERY_THRESHOLD = 300_000; // синхронизировано с PlatformSettings.freeDeliveryThreshold по умолчанию

export interface CartItemDetail {
  id: string;
  quantity: number;
  priceAtAdd: number;
  currentPrice: number;
  priceChanged: boolean;
  maxStock: number;
  product: { id: string; name: string; slug: string; image: string | null };
  variant: { id: string; name: string | null; attributes: Record<string, string> | null };
  sellerId: string;
  sellerName: string;
}

export interface CartGroupBySeller {
  sellerId: string;
  sellerName: string;
  items: CartItemDetail[];
  subtotal: number;
}

export interface CartSummary {
  cartId: string | null;
  groups: CartGroupBySeller[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  freeDeliveryRemaining: number;
}

async function getCartWithDetailsUncached(): Promise<CartSummary> {
  const session = await auth();
  const cookieStore = await cookies();

  const cart = session?.user
    ? await prisma.cart.findUnique({ where: { userId: session.user.id } })
    : await (async () => {
        const guestCartId = cookieStore.get(GUEST_CART_COOKIE)?.value;
        if (!guestCartId) return null;
        return prisma.cart.findUnique({ where: { sessionId: guestCartId } });
      })();

  if (!cart) {
    return { cartId: null, groups: [], itemCount: 0, subtotal: 0, deliveryFee: 0, total: 0, freeDeliveryRemaining: FREE_DELIVERY_THRESHOLD };
  }

  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: {
      product: { include: { images: { where: { isMain: true }, take: 1 }, seller: { select: { id: true, companyName: true } } } },
      variant: true,
    },
    orderBy: { addedAt: "desc" },
  });

  const detailedItems: CartItemDetail[] = items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    priceAtAdd: Number(item.priceAtAdd),
    currentPrice: Number(item.variant.price),
    priceChanged: Number(item.priceAtAdd) !== Number(item.variant.price),
    maxStock: item.variant.stock,
    product: {
      id: item.product.id,
      name: item.product.name,
      slug: item.product.slug,
      image: item.product.images[0]?.url ?? null,
    },
    variant: {
      id: item.variant.id,
      name: item.variant.name,
      attributes: (item.variant.attributes as Record<string, string> | null) ?? null,
    },
    sellerId: item.product.seller.id,
    sellerName: item.product.seller.companyName,
  }));

  // Группировка по продавцу — мультивендорный чекаут показывает раздельные
  // блоки (у Uzum/Ozon так же), это готовит UI к следующему шагу checkout,
  // где на каждого продавца создаётся отдельный OrderItem (см. Order model).
  const groupsMap = new Map<string, CartGroupBySeller>();
  for (const item of detailedItems) {
    if (!groupsMap.has(item.sellerId)) {
      groupsMap.set(item.sellerId, { sellerId: item.sellerId, sellerName: item.sellerName, items: [], subtotal: 0 });
    }
    const group = groupsMap.get(item.sellerId)!;
    group.items.push(item);
    group.subtotal += item.currentPrice * item.quantity;
  }

  const groups = Array.from(groupsMap.values());
  const subtotal = groups.reduce((sum, g) => sum + g.subtotal, 0);
  const itemCount = detailedItems.reduce((sum, i) => sum + i.quantity, 0);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : 25_000;

  return {
    cartId: cart.id,
    groups,
    itemCount,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    freeDeliveryRemaining: Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal),
  };
}

/**
 * React cache() дедуплицирует вызовы с одинаковыми (нулевыми) аргументами
 * в пределах одного рендера сервера — StorefrontLayout, /cart и /checkout
 * все запрашивают корзину независимо, без этого было бы 2-3 одинаковых
 * похода в БД на один HTTP-запрос.
 */
export const getCartWithDetails = cache(getCartWithDetailsUncached);
