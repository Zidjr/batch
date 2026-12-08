import { expect, test } from "@playwright/test";

test("home page returns 200, renders Alfa Slab One Batch logo, patterns, and folded-stack icons", async ({
  page,
  request,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  const heading = page.getByRole("heading", { name: /batch/i });
  await expect(heading).toBeVisible();

  const logoImg = page.locator('img[src*="batch-logo-primary.svg"]');
  await expect(logoImg).toBeVisible();
  const logoDims = await logoImg.evaluate((el: HTMLImageElement) => ({
    complete: el.complete,
    naturalWidth: el.naturalWidth,
    naturalHeight: el.naturalHeight,
  }));
  expect(logoDims).toEqual({
    complete: true,
    naturalWidth: 432,
    naturalHeight: 120,
  });

  await expect(page.locator('link[rel="icon"][href="/icon.svg"]')).toHaveCount(
    1
  );
  await expect(
    page.locator('link[rel="apple-touch-icon"][href="/apple-touch-icon.png"]')
  ).toHaveCount(1);
  await expect(
    page.locator('link[rel="manifest"][href="/site.webmanifest"]')
  ).toHaveCount(1);

  const assetPaths = [
    "/icon.svg",
    "/favicon.ico",
    "/favicon-32x32.png",
    "/apple-touch-icon.png",
    "/android-chrome-192x192.png",
    "/android-chrome-512x512.png",
    "/site.webmanifest",
    "/brand/pattern-swiss-grid.svg",
    "/brand/pattern-swiss-batch.svg",
  ];
  for (const assetPath of assetPaths) {
    const res = await request.get(assetPath);
    expect(res.status(), `Expected 200 for ${assetPath}`).toBe(200);
  }

  const iconSvgBody = await (await request.get("/icon.svg")).text();
  expect(iconSvgBody).toContain("#121212");
  expect(iconSvgBody).toContain("#e82c2a");

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(hasHorizontalOverflow).toBe(false);

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
