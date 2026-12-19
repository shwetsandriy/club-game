import { expect, test } from "@playwright/test";

test("plays the episode, resumes the branch, and records mobile screenshots", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  const shot = async (name: string) => {
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `artifacts/${info.project.name}/${name}.png`,
      fullPage: true,
      animations: "disabled",
    });
  };
  await shot("01-menu");
  await page.getByRole("button", { name: "Нова гра" }).click();
  const next = page.getByRole("button", { name: "Далі" });
  await next.click();
  await shot("02-dialogue");
  async function untilChoiceOrEnd() {
    for (let i = 0; i < 100 && (await next.count()); i++) await next.click();
  }
  await untilChoiceOrEnd();
  await expect(page.locator(".options button")).toHaveCount(3);
  await shot("03-choice");
  await page.locator(".options button").nth(1).click();
  const branchText = await page.locator("article p").innerText();
  await page.reload();
  await page.getByRole("button", { name: "Продовжити" }).click();
  await expect(page.locator("article p")).toHaveText(branchText);
  for (let i = 0; i < 4; i++) {
    await untilChoiceOrEnd();
    await page.locator(".options button").last().click();
  }
  await untilChoiceOrEnd();
  await expect(page.getByText("Першу серію завершено.")).toBeVisible();
  await shot("04-complete");
  await page.getByRole("button", { name: "Історія" }).click();
  await expect(
    page.getByText("Настільки, що він почав повертати гостям їхні ключі."),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("keeps progress when restart is cancelled and persists settings", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Нова гра" }).click();
  await page.getByRole("button", { name: "Далі" }).click();
  await page.getByRole("button", { name: "Меню", exact: true }).click();
  await page.getByRole("button", { name: "Нова гра" }).click();
  await page.getByRole("button", { name: "Скасувати" }).click();
  await page.getByRole("button", { name: "Налаштування" }).click();
  await page.getByLabel("Розмір тексту").selectOption("25");
  await page.reload();
  await page.getByRole("button", { name: "Продовжити" }).click();
  await expect(page.locator("article p")).toContainText(
    "Спершу ти помічаєш валізу.",
  );
  await expect(page.locator("article")).toHaveCSS("font-size", "25px");
});

test("reopens the production build offline after caching", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Playwright offline service worker coverage runs in Chromium",
  );
  await page.goto("./");
  await page.getByRole("button", { name: "Нова гра" }).click();
  await page.getByRole("button", { name: "Далі" }).click();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Продовжити" }).click();
  await expect(page.locator("article p")).toContainText("Спершу ти помічаєш");
});
