import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Prisma } from "@prisma/client";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Денежные суммы в этом проекте приходят из двух разных источников:
 * 1) уже посчитанные в data-layer как обычные number (см. src/lib/data/cart.ts,
 *    products.ts — там Decimal явно конвертируется через Number()),
 * 2) сырые поля Prisma-моделей (Order.total, OrderItem.price,
 *    SellerProfile.balance и т.д.), у которых тип не number, а
 *    Prisma.Decimal — отдельный класс (обёртка над decimal.js) для точной
 *    денежной арифметики без ошибок округления float.
 *
 * Раньше formatPrice принимала только number | string — при передаче
 * "сырого" Decimal-поля напрямую (что происходило в добрых 10 местах:
 * страницы заказов, финансы продавца и т.д.) это реальная ошибка типов,
 * которую находит tsc/next build (структурная типизация: класс Decimal не
 * совпадает ни с number, ни со string), даже при том что Number(decimal)
 * прекрасно отработал бы в рантайме. Добавляем Prisma.Decimal как
 * legitimate третий вариант типа — это чинит все вызовы разом, без
 * необходимости оборачивать каждый в Number(...) по отдельности.
 */
type MoneyValue = number | string | Prisma.Decimal;

function toNumber(amount: MoneyValue): number {
  if (typeof amount === "number") return amount;
  if (typeof amount === "string") return Number(amount);
  return amount.toNumber();
}

/**
 * Форматирование цены по требованию п.1.4 ТЗ: разделитель — пробел,
 * валюта — сўм. Единая функция, чтобы формат не разъезжался по компонентам.
 */
export function formatPrice(amount: MoneyValue): string {
  const value = toNumber(amount);
  return `${Math.round(value).toLocaleString("ru-RU").replace(/,/g, " ")} сўм`;
}

export function formatCompactPrice(amount: MoneyValue): string {
  const value = toNumber(amount);
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(".0", "")} млн сўм`;
  return formatPrice(value);
}

export function calculateDiscountPercent(price: number, compareAtPrice: number | null | undefined): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

