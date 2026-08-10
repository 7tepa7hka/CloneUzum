import { describe, it, expect } from "vitest";
import { formatPrice, formatCompactPrice, calculateDiscountPercent } from "@/lib/utils";

describe("formatPrice", () => {
  it("форматирует число с пробелом как разделителем разрядов и добавляет 'сўм'", () => {
    expect(formatPrice(1500000)).toBe("1 500 000 сўм");
  });

  it("округляет дробные значения", () => {
    expect(formatPrice(999.6)).toBe("1 000 сўм");
  });

  it("принимает строку и корректно её парсит", () => {
    expect(formatPrice("250000")).toBe("250 000 сўм");
  });

  it("корректно форматирует ноль", () => {
    expect(formatPrice(0)).toBe("0 сўм");
  });
});

describe("formatCompactPrice", () => {
  it("сокращает суммы от миллиона до 'X.X млн сўм'", () => {
    expect(formatCompactPrice(2_500_000)).toBe("2.5 млн сўм");
  });

  it("не сокращает суммы меньше миллиона", () => {
    expect(formatCompactPrice(850_000)).toBe("850 000 сўм");
  });

  it("убирает '.0' у круглых миллионов", () => {
    expect(formatCompactPrice(3_000_000)).toBe("3 млн сўм");
  });
});

describe("calculateDiscountPercent", () => {
  it("возвращает null, если старой цены нет", () => {
    expect(calculateDiscountPercent(100_000, null)).toBeNull();
    expect(calculateDiscountPercent(100_000, undefined)).toBeNull();
  });

  it("возвращает null, если старая цена не выше текущей (нет реальной скидки)", () => {
    expect(calculateDiscountPercent(100_000, 100_000)).toBeNull();
    expect(calculateDiscountPercent(100_000, 90_000)).toBeNull();
  });

  it("считает процент скидки округлённо", () => {
    expect(calculateDiscountPercent(750_000, 1_000_000)).toBe(25);
  });

  it("округляет до ближайшего целого процента", () => {
    expect(calculateDiscountPercent(33, 100)).toBe(67);
  });
});
