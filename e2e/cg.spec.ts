import { test, expect } from "@playwright/test";

test("plays cinematic cues and opens the gallery on a narrow screen", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 320, height: 568 });
  const first = "./art/hotel-exterior.webp";
  const second = "./art/hotel-lobby.webp";
  const fixture = {
    id: "cg-fixture",
    title: "CG",
    scenes: [
      {
        id: "s1",
        title: "CG",
        nodes: [
          {
            id: "a",
            kind: "narration",
            text: "First",
            cg: { id: "arrival", image: first, title: "Перший кадр" },
          },
          { id: "b", kind: "dialogue", speaker: "Героїня", text: "Second" },
          {
            id: "c",
            kind: "thought",
            text: "Third",
            cg: { id: "lobby", image: second },
          },
          { id: "d", kind: "narration", text: "Exit", cg: null },
        ],
      },
    ],
  };
  await page.route(/\/src\/story\/episode-01\.json(?:\?.*)?$/, (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `export default ${JSON.stringify(fixture)}`,
    }),
  );
  await page.goto("http://127.0.0.1:4174/hotel-story/");
  await page.getByRole("button", { name: "Галерея" }).click();
  await expect(page.getByText("Заблоковано")).toHaveCount(2);
  await page.getByRole("button", { name: "← До меню" }).click();
  await page.getByRole("button", { name: "Нова гра" }).click();
  const art = page.locator(".cinematic .incoming");
  const next = page.getByRole("button", { name: "Далі" });
  await expect(art).toHaveAttribute("src", first);
  await next.click();
  await page.reload();
  await page.getByRole("button", { name: "Продовжити" }).click();
  await expect(art).toHaveAttribute("src", first);
  const pause = await page.addStyleTag({
    content: `
    .cinematic img {
      animation-play-state: paused !important;
      animation-delay: -160ms !important;
    }
  `,
  });
  const outgoing = page.locator(".cinematic .outgoing");
  await next.click();
  await expect(art).toHaveAttribute("src", second);
  await expect(art).toHaveCSS("opacity", "0.5");
  await expect(outgoing).toHaveCSS("opacity", "1");
  await pause.evaluate((element) => element.parentNode?.removeChild(element));
  await expect(outgoing).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await next.click();
  await expect(page.locator(".cinematic img")).toHaveCount(0);
  await page.getByRole("button", { name: "Меню", exact: true }).click();
  await page.getByRole("button", { name: "Галерея" }).click();
  await page.getByRole("button", { name: "Перший кадр" }).click();
  const viewer = page.getByRole("dialog", { name: "Перший кадр" });
  await expect(viewer).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await viewer.getByRole("button", { name: "Закрити" }).click();
  await expect(viewer).toBeHidden();
});
