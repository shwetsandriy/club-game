import { expect, test } from "@playwright/test";

const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [393, 852],
  [430, 932],
] as const;

test("menu, settings, and the choice remain readable at five iPhone sizes", async ({
  page,
}, info) => {
  await page.goto("./");
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await expect(
      page.getByRole("button", { name: "Нова гра" }),
    ).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.getByRole("button", { name: "Серії", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Серії" })).toBeVisible();
  await page.screenshot({
    path: `artifacts/redesign/${info.project.name}/06-episodes.png`,
  });
  await page.getByRole("button", { name: /Порожній номер/ }).click();
  await page.getByLabel("Налаштування").click();
  await page.getByLabel("Розмір тексту").selectOption("25");
  await expect(page.locator(".awaiting-art")).toHaveCount(0);
  await page.screenshot({
    path: `artifacts/redesign/${info.project.name}/07-settings.png`,
  });
  await page.getByRole("button", { name: /Назад/ }).click();
  await page.locator(".dialogue-text").click();
  await expect(page.locator(".dialogue-text")).toContainText(
    "Спершу ти помічаєш",
  );
  const next = page.getByRole("button", { name: "Далі" });
  for (let i = 0; i < 35 && (await next.count()); i++) {
    await next.evaluate((button) => (button as HTMLButtonElement).click());
  }
  const choice = page.locator(".options button").last();
  await expect(choice).toBeVisible();

  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await choice.scrollIntoViewIfNeeded();
    await expect(choice).toBeInViewport();
    const geometry = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
      target:
        document
          .querySelector(".options button:last-child")
          ?.getBoundingClientRect().height ?? 0,
    }));
    expect(geometry.width).toBe(geometry.viewport);
    expect(geometry.target).toBeGreaterThanOrEqual(44);
  }
  await choice.evaluate((button) => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await expect(page.locator(".dialogue-text")).toContainText(
    "Тримайте. Але не відкривайте без мене.",
  );
  await page.getByRole("button", { name: "Меню", exact: true }).click();
  await page.getByRole("button", { name: "Нова гра" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.screenshot({
    path: `artifacts/redesign/${info.project.name}/08-restart.png`,
  });
});
