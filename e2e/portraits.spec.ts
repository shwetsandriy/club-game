import { test, expect } from "@playwright/test";

test("keeps portraits aligned through both expression fades", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  await page.getByRole("button", { name: "Нова гра" }).click();
  const next = page.locator(".continue");
  for (let line = 1; line <= 14; line++) {
    if (line === 7 || line === 14) {
      const actor = page.locator(".portrait.active");
      await expect(actor.locator(".incoming")).toHaveCSS("opacity", "1");
      await expect(actor.locator(".outgoing")).toHaveCount(0);
      const pause = await page.addStyleTag({
        content: `.portrait.active img {
          animation-play-state: paused !important;
          animation-delay: -150ms !important;
        }`,
      });
      await next.click();
      for (const name of [".incoming", ".outgoing"]) {
        const image = actor.locator(name);
        await expect(image).toHaveCSS("animation-duration", "0.3s");
        await expect(image).toHaveCSS("opacity", "0.5");
      }
      expect(await actor.locator(".incoming").boundingBox()).toEqual(
        await actor.locator(".outgoing").boundingBox(),
      );
      await page.screenshot({
        path: `artifacts/expressions/${info.project.name}-${line}.png`,
        scale: "css",
      });
      await pause.evaluate((el) => el.parentNode?.removeChild(el));
      await expect(actor.locator(".outgoing")).toHaveCount(0);
    } else await next.evaluate((el) => (el as HTMLButtonElement).click());
  }
});

test("restores the same portrait and keeps the face above enlarged dialogue", async ({
  page,
}) => {
  const missing: string[] = [];
  page.on("response", (r) => {
    if (r.url().endsWith(".webp") && !r.ok() && r.status() !== 304)
      missing.push(r.status() + " " + r.url());
  });
  await page.goto("./");
  await page.getByRole("button", { name: "Налаштування" }).click();
  await page.getByLabel("Розмір тексту").selectOption("25");
  await page.getByRole("button", { name: /Назад/ }).click();
  await page.getByRole("button", { name: "Нова гра" }).click();
  const next = page.locator(".continue");
  await next.click();
  await next.click();
  const actor = page.locator(
    ".active[data-character=heroine][data-emotion=surprised]",
  );
  await expect(actor.locator("img.incoming")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Продовжити" }).click();
  await expect(actor.locator("img.incoming")).toBeVisible();
  await page.locator(".scene img.incoming").evaluateAll(async (images) => {
    await Promise.all(
      images.map((image) => (image as HTMLImageElement).decode()),
    );
  });
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [393, 852],
    [430, 932],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const geometry = await page.evaluate(() => {
      const sprite = document
        .querySelector(".active img")!
        .getBoundingClientRect();
      return {
        faceBottom:
          sprite.top + Math.min(sprite.height, sprite.width * 1.5) * 0.3,
        panel: document.querySelector("article")!.getBoundingClientRect().top,
        width: document.documentElement.scrollWidth,
      };
    });
    expect(geometry.faceBottom).toBeLessThan(geometry.panel);
    expect(geometry.width).toBe(width);
  }
  expect(missing).toEqual([]);
});
