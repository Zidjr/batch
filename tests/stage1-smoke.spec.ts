import { expect, test } from "@playwright/test";

test("home page returns 200, renders Obviously BATCH wordmark, Anton body font, patterns, and folded-stack icons", async ({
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

  const heading = page.getByRole("heading", { name: /^BATCH$/ });
  await expect(heading).toBeVisible();
  await expect(page.getByText(/CAIRO SENIOR DROPS/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Explore Blanks/i })).toBeVisible();
  await expect(
    page.locator('img[src*="batch-logo-primary.svg"]')
  ).toHaveCount(0);

  const heroVideo = page.getByTestId("hero-video");
  await expect(heroVideo).toBeVisible();
  await page.waitForTimeout(400);
  const videoProps = await heroVideo.evaluate((el) => {
    const v = el as HTMLVideoElement;
    const style = getComputedStyle(v);
    const sec = v.closest("section");
    return {
      muted: v.muted,
      autoplay: v.autoplay,
      loop: v.loop,
      playsInline: v.playsInline,
      controls: v.controls,
      paused: v.paused,
      currentTime: v.currentTime,
      objectFit: style.objectFit,
      objectPosition: style.objectPosition,
      srcAttr: v.getAttribute("src") ?? "",
      sourceSrc: v.querySelector("source")?.getAttribute("src") ?? "",
      buttonCountInHero: sec ? sec.querySelectorAll("button").length : -1,
    };
  });
  expect(videoProps.muted).toBe(true);
  expect(videoProps.autoplay).toBe(true);
  expect(videoProps.loop).toBe(true);
  expect(videoProps.playsInline).toBe(true);
  expect(videoProps.controls).toBe(false);
  expect(videoProps.buttonCountInHero).toBe(0);
  expect(videoProps.paused).toBe(false);
  expect(videoProps.objectFit).toBe("cover");
  expect(videoProps.objectPosition).toBe("50% 50%");
  expect(videoProps.srcAttr).toBe("/videos/first-drop.mp4");
  expect(videoProps.sourceSrc).toBe("/videos/first-drop.mp4");

  const tagline = page.getByTestId("hero-tagline");
  await expect(tagline).toBeVisible();
  const taglineStyle = await tagline.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      color: s.color,
      backgroundColor: s.backgroundColor,
    };
  });
  expect(taglineStyle.color).toBe("rgb(255, 255, 255)");
  expect(taglineStyle.backgroundColor).toBe("rgba(0, 0, 0, 0)");

  const heroSectionBg = await heroVideo.evaluate((el) => {
    const sec = el.closest("section");
    return sec ? getComputedStyle(sec).backgroundImage : "";
  });
  expect(heroSectionBg).not.toContain("pattern-swiss-grid.svg");

  const underlay = page.locator(
    '#how-it-works [data-testid="how-it-works-swiss-underlay"]'
  );
  await expect(underlay).toHaveCount(1);
  const underlayStyle = await underlay.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      backgroundImage: s.backgroundImage,
      opacity: parseFloat(s.opacity),
      maskImage: s.maskImage || s.webkitMaskImage,
    };
  });
  expect(underlayStyle.backgroundImage).toContain("pattern-swiss-grid.svg");
  expect(underlayStyle.opacity).toBeGreaterThanOrEqual(0.6);
  expect(underlayStyle.maskImage).not.toBe("none");

  const bandCount = await page.getByTestId("swiss-pattern-band").count();
  expect(bandCount).toBeGreaterThanOrEqual(2);
  await expect(
    page.locator('#delivery-policy [data-testid="delivery-policy-swiss-underlay"]')
  ).toHaveCount(1);
  await expect(
    page.locator('#contact [data-testid="contact-swiss-underlay"]')
  ).toHaveCount(1);

  await page.evaluate(() => document.fonts.ready);

  const fontCheck = await heading.evaluate((el) => {
    const h1Family = getComputedStyle(el).fontFamily;
    const bodyFamily = getComputedStyle(document.body).fontFamily;
    const loadedFamilies = Array.from(document.fonts)
      .filter((f) => f.status === "loaded")
      .map((f) => f.family);
    return { h1Family, bodyFamily, loadedFamilies };
  });

  expect(fontCheck.h1Family.toLowerCase()).toContain("obviously");
  expect(fontCheck.bodyFamily).toContain("Anton");
  expect(
    fontCheck.loadedFamilies.some((f) => f.toLowerCase().includes("obviously"))
  ).toBe(true);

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
    "/videos/first-drop.mp4",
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
