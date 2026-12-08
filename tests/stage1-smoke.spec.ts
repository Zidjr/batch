import { expect, test } from "@playwright/test";

test("home page returns 200 and renders Batch wordmark without errors", async ({
  page,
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
  const logoLoaded = await logoImg.evaluate(
    (el: HTMLImageElement) => el.complete && el.naturalWidth > 0
  );
  expect(logoLoaded).toBe(true);

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(hasHorizontalOverflow).toBe(false);

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
