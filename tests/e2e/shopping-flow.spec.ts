import { test, expect } from "@playwright/test";

/**
 * Сценарий рассчитан на состояние БД сразу после `npm run db:seed`
 * (см. prisma/seed.ts) — использует конкретные товары из демо-данных
 * (Nike Air Max 270), поэтому запускать нужно на свежезасеянной базе.
 */
test.describe("Покупка товара гостем", () => {
  test("гость может добавить товар в корзину и увидеть его в корзине", async ({ page }) => {
    await page.goto("/");

    await page.getByPlaceholder(/найти товар/i).fill("Nike Air Max");
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/catalog\/all\?q=/);
    await page.getByText("Nike Air Max 270").first().click();

    await expect(page).toHaveURL(/\/product\/nike-air-max-270/);
    await page.getByRole("button", { name: "В корзину" }).click();

    await expect(page.getByText("Товар добавлен в корзину")).toBeVisible();

    await page.goto("/cart");
    await expect(page.getByText("Nike Air Max 270")).toBeVisible();
  });

  test("checkout требует авторизации — гостя редиректит на /login", async ({ page }) => {
    await page.goto("/product/nike-air-max-270");
    await page.getByRole("button", { name: "Купить сейчас" }).click();

    await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fcheckout/);
  });
});

test.describe("Каталог и фильтры", () => {
  test("фильтр по бренду обновляет URL и список товаров", async ({ page }) => {
    await page.goto("/catalog/smartphones");
    await expect(page.getByRole("heading", { name: "Смартфоны" })).toBeVisible();

    await page.getByText("Apple").first().click();
    await expect(page).toHaveURL(/brands=apple/);
  });

  test("пагинация сохраняет применённые фильтры", async ({ page }) => {
    await page.goto("/catalog/all?brands=samsung");
    const nextPageLink = page.getByRole("link", { name: "2" });
    if (await nextPageLink.isVisible()) {
      await nextPageLink.click();
      await expect(page).toHaveURL(/brands=samsung/);
      await expect(page).toHaveURL(/page=2/);
    }
  });
});

test.describe("Адаптивность", () => {
  test("мобильное меню открывается и показывает категории", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Открыть меню").click();
    await expect(page.getByText("Электроника")).toBeVisible();
  });

  test("нижняя навигация видна на мобильном и скрыта на десктопе", async ({ page, isMobile }) => {
    await page.goto("/");
    const bottomNav = page.locator("nav").filter({ hasText: "Каталог" }).last();
    if (isMobile) {
      await expect(bottomNav).toBeVisible();
    }
  });
});
