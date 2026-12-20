import { expect, test } from "@playwright/test";
import { compileEpisode } from "../src/engine";
import { key } from "../src/persistence";
import { walk } from "../src/paths";
import data from "../src/story/episode-01.json" with { type: "json" };

const episode = compileEpisode(data);
const route = [...walk(episode)].find((path) =>
  path.history.some(
    ({ id, option }) => id === "episode-01/c4" && option === "o1",
  ),
)!;

test("restores and captures all three production CG, then opens the gallery", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  const art = page.locator(".cinematic .incoming");
  const next = page.getByRole("button", { name: "Далі" });
  for (const [node, id] of [
    ["s3/line-12", "room-17"],
    ["s4/c4/o1/4", "tea-for-two"],
    ["s5/line-27", "room-23"],
  ]) {
    // Restore at the previous line, then enter the CG through the game controls.
    const index =
      route.history.findIndex(({ id }) => id === `episode-01/${node}`) - 1;
    await page.evaluate(
      ({ key, save }) => localStorage.setItem(key, JSON.stringify(save)),
      {
        key,
        save: {
          version: 1,
          episode: episode.id,
          current: route.history[index].id,
          history: route.history.slice(0, index),
        },
      },
    );
    await page.reload();
    await page.getByRole("button", { name: "Продовжити" }).click();
    await next.click();
    await expect(art).toHaveAttribute("src", `./art/cg-${id}.webp`);
    await art.evaluate((img) => (img as HTMLImageElement).decode());
    await expect(art).toHaveCSS("opacity", "1");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
    if (info.project.name === "iphone-webkit")
      await page.screenshot({
        path: `artifacts/episode-01-cg/${id}.png`,
        scale: "css",
      });
  }

  await next.click();
  await page.reload();
  await page.getByRole("button", { name: "Продовжити" }).click();
  await expect(art).toHaveAttribute("src", "./art/cg-room-23.webp");
  for (let i = 0; i < 4; i++) await next.click();
  await expect(page.getByText("Першу серію завершено.")).toBeVisible();
  await expect(page.locator(".cinematic img")).toHaveCount(0);
  await page.getByRole("button", { name: "До головного меню" }).click();
  await page.getByRole("button", { name: "Галерея" }).click();
  await expect(page.locator("button.gallery-card")).toHaveCount(3);
  await page.getByRole("button", { name: "П'ять хвилин за чаєм" }).click();
  await expect(page.getByRole("dialog").getByRole("img")).toHaveAttribute(
    "src",
    "./art/cg-tea-for-two.webp",
  );
});
