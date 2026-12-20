import { expect, test } from "@playwright/test";
import { characters } from "../src/assets";

const expressions = [
  "heroine-serious",
  "heroine-surprised",
  "heroine-worried",
  "caretaker-serious",
  "caretaker-smirk",
  "caretaker-worried",
].map((name) => name + ".webp");

test("plays the episode, resumes the branch, and records mobile screenshots", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  const shot = async (name: string) => {
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.locator(".scene .incoming").evaluateAll(async (images) => {
      await Promise.all(
        images.map((image) => (image as HTMLImageElement).decode()),
      );
    });
    await expect(page.locator(".awaiting-art")).toHaveCount(0);
    await page.screenshot({
      path: `artifacts/redesign/${info.project.name}/${name}.png`,
      fullPage: name !== "05-history",
      animations: "disabled",
    });
  };
  await shot("01-menu");
  await page.getByRole("button", { name: "Нова гра" }).click();
  const next = page.getByRole("button", { name: "Далі" });
  const locations = new Set<string>();
  const portraits = new Set<string>();
  let thoughtCaptured = false;
  let narrationCaptured = false;
  async function captureArt() {
    const location = await page.locator(".scene").getAttribute("data-location");
    if (location && !locations.has(location)) {
      locations.add(location);
      await shot(`location-${location}`);
    }
    if (!thoughtCaptured && (await page.locator("article.thought").count())) {
      thoughtCaptured = true;
      await expect(page.locator("article.thought p")).toHaveCSS(
        "font-style",
        "italic",
      );
      await shot("09-thought");
    }
    const narration = page
      .locator("article")
      .filter({
        has: page.getByRole("heading", { name: "Оповідач", exact: true }),
      })
      .locator("p");
    if (
      !narrationCaptured &&
      (await narration.count()) &&
      (await narration.innerText()).length > 210
    ) {
      narrationCaptured = true;
      await shot("10-long-narration");
    }
    const sprite = page.locator(".portrait .incoming");
    if (!(await sprite.count())) return;
    const filename = (await sprite.getAttribute("src"))?.split("/").at(-1);
    if (filename && !portraits.has(filename)) {
      portraits.add(filename);
      await shot(`portrait-${filename.replace(".webp", "")}`);
    }
  }
  async function untilChoiceOrEnd() {
    for (let i = 0; i < 100 && (await next.count()); i++) {
      await captureArt();
      await next.evaluate((button) => (button as HTMLButtonElement).click());
    }
  }
  await untilChoiceOrEnd();
  await expect(page.locator(".options button")).toHaveCount(3);
  await shot("03-choice");
  await page.reload();
  await page.getByRole("button", { name: "Продовжити" }).click();
  await expect(page.locator(".options button")).toHaveCount(3);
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
  expect([...locations].sort()).toEqual([
    "lobby",
    "s1",
    "s2",
    "s3",
    "s4",
    "s5",
  ]);
  for (const id of ["heroine", "caretaker", "agatha", "felix", "morel"]) {
    expect([...portraits].some((file) => file.startsWith(id + "-"))).toBe(true);
  }
  expect(thoughtCaptured && narrationCaptured).toBe(true);
  for (const file of expressions) expect(portraits.has(file), file).toBe(true);
  await page.getByRole("button", { name: "Історія" }).click();
  await expect(
    page.getByText("Настільки, що він почав повертати гостям їхні ключі."),
  ).toBeVisible();
  await shot("05-history");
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
  await page.waitForFunction(
    () => navigator.serviceWorker.controller !== null,
    undefined,
    { timeout: 15000 },
  );
  const cached = await page.evaluate(async () => {
    const names = await caches.keys();
    const cache = await caches.open(
      names.find((name) => name.startsWith("hotel-"))!,
    );
    const assets = (await cache.keys()).filter((request) =>
      request.url.endsWith(".webp"),
    );
    return assets.map((request) =>
      new URL(request.url).pathname.split("/").at(-1),
    );
  });
  expect(cached).toEqual(
    expect.arrayContaining([
      "cg-room-17.webp",
      "cg-tea-for-two.webp",
      "cg-room-23.webp",
    ]),
  );
  for (const actor of Object.values(characters)) {
    for (const url of Object.values(actor.portraits))
      expect(cached).toContain(url.split("/").at(-1));
  }
  await page.getByRole("button", { name: "Далі" }).click();
  await context.setOffline(true);
  const failures: string[] = [];
  page.on("requestfailed", (request) => {
    if (new URL(request.url()).origin === new URL(page.url()).origin) {
      failures.push(`${request.url()} ${request.failure()?.errorText}`);
    }
  });
  await page.reload();
  const resume = page.getByRole("button", { name: "Продовжити" });
  await expect(resume, failures.join("\n")).toBeVisible({ timeout: 10000 });
  await resume.click();
  await expect(page.locator("article p")).toContainText("Спершу ти помічаєш");
  await expect(page.locator(".backdrop .incoming")).toBeVisible();
  await page.locator(".continue").click();
  const sprite = page.locator(".portrait .incoming");
  await expect(sprite).toHaveAttribute("src", "./art/heroine-surprised.webp");
  await sprite.evaluate((image) => (image as HTMLImageElement).decode());
  await page.getByRole("button", { name: "Меню", exact: true }).click();
  await page.getByRole("button", { name: "Галерея" }).click();
  await expect(page.getByRole("heading", { name: "Галерея" })).toBeVisible();
});
