import { expect, test } from "@playwright/test";

test("Google Fonts serves the requested faces for Ukrainian Cyrillic", async ({
  page,
}) => {
  await page.goto("./");
  const missing = await page.evaluate(async () => {
    const combinations = [
      '500 24px "Cormorant Garamond"',
      '600 24px "Cormorant Garamond"',
      '700 24px "Cormorant Garamond"',
      '400 19px "Lora"',
      '500 19px "Lora"',
      '600 19px "Lora"',
      'italic 400 19px "Lora"',
    ];
    const invalid: string[] = [];
    for (const font of combinations) {
      for (const glyph of "ҐЄІЇґєії") {
        const faces = await document.fonts.load(font, glyph);
        if (!faces.length || faces.some((face) => face.status !== "loaded")) {
          invalid.push(`${font} · ${glyph}`);
        }
      }
    }
    return invalid;
  });
  expect(missing).toEqual([]);
});

test("title and dialogue still fit when Google Fonts are unreachable", async ({
  page,
}) => {
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("./");
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS(
    "font-family",
    /Georgia/,
  );
  await page.getByRole("button", { name: "Нова гра" }).click();
  await expect(page.locator(".dialogue-text")).toHaveCSS(
    "font-family",
    /Georgia/,
  );
  await expect(page.locator(".dialogue-text")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
