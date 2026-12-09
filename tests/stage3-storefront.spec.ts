import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function collectFiles(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

const TEST_PRODUCTS = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    slug: "brown-white-ringer-t-shirt",
    name_en: "Brown-white Ringer T-shirt",
    name_ar: "تيشيرت رينجر بني وأبيض",
    description_en: "Ringer tee",
    description_ar: "تيشيرت رينجر",
    category: "ringer-tees",
    base_price_egp: 550,
    compare_at_price_egp: 700,
    image_paths: [],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 1,
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    slug: "white-olive-ringer-t-shirt",
    name_en: "White-olive Ringer T-shirt",
    name_ar: "تيشيرت رينجر أبيض وزيتوني",
    description_en: "Ringer tee",
    description_ar: "تيشيرت رينجر",
    category: "ringer-tees",
    base_price_egp: 550,
    compare_at_price_egp: 700,
    image_paths: [],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 2,
  },
  {
    id: "33333333-3333-3333-3333-333333333333",
    slug: "blue-striped-shirt",
    name_en: "Blue striped shirt",
    name_ar: "قميص مخطط أزرق",
    description_en: "Striped shirt",
    description_ar: "قميص مخطط",
    category: "shirts",
    base_price_egp: 600,
    compare_at_price_egp: 850,
    image_paths: [],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 3,
  },
  {
    id: "44444444-4444-4444-4444-444444444444",
    slug: "fw25-hoodie-set-brown",
    name_en: "FW25 Hoodie Set — Brown",
    name_ar: "طقم هودي FW25 — بني",
    description_en: "FW25 hoodie and sweatpants set in brown",
    description_ar: "طقم هودي وسويت بانتس FW25 بني",
    category: "hoodie-sets",
    base_price_egp: null,
    compare_at_price_egp: null,
    image_paths: [],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 4,
  },
  {
    id: "55555555-5555-5555-5555-555555555555",
    slug: "fw25-hoodie-set-black",
    name_en: "FW25 Hoodie Set — Black",
    name_ar: "طقم هودي FW25 — أسود",
    description_en: "FW25 hoodie and sweatpants set in black",
    description_ar: "طقم هودي وسويت بانتس FW25 أسود",
    category: "hoodie-sets",
    base_price_egp: null,
    compare_at_price_egp: null,
    image_paths: [],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 5,
  },
];

async function waitForServer(url: string, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status === 200) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

test.describe("Stage 3: Bilingual Storefront & Flying Papers UI", () => {
  test("src/ contains zero hardcoded starter product names or prices", () => {
    const srcFiles = collectFiles(path.join(ROOT, "src"));
    for (const filePath of srcFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      expect(content).not.toContain("Brown-white Ringer T-shirt");
      expect(content).not.toContain("White-olive Ringer T-shirt");
      expect(content).not.toContain("Blue striped shirt");
      expect(content).not.toContain("Black Baby Tee");
      expect(content).not.toContain("White Baby Tee");
      expect(content).not.toContain("FW25 Hoodie Set — Brown");
      expect(content).not.toContain("FW25 Hoodie Set — Black");
    }
  });

  test("EN/AR toggle flips RTL, size-guide shows brief numbers only, swap-ready gallery/delivery/size-guide images load with zero overflow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => pageErrors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await expect(page.locator("#gallery")).toContainText("Broke Millionaires");
    await expect(page.getByTestId("past-batch-entry")).toHaveCount(1);
    await expect(page.locator("#gallery img")).toHaveCount(3);
    await expect(page.locator("#delivery-policy img")).toHaveCount(0);
    const gallerySrcs = await page
      .locator("#gallery img")
      .evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).src));
    expect(gallerySrcs.map((s) => new URL(s).pathname)).toEqual([
      "/images/gallery/batch-01.jpg",
      "/images/gallery/batch-02.jpg",
      "/images/gallery/batch-04.jpg",
    ]);
    const policyText = await page.locator("#delivery-policy").innerText();
    expect(policyText).toContain("DELIVERY & PRODUCTION POLICY");
    expect(policyText).toContain(
      "Production starts only after the customer approves the design proof."
    );
    expect(policyText).toContain("DELIVERY TIME");
    expect(policyText).toContain(
      "Orders are delivered within 3-5 working days. Pre-orders are delivered within 7-10 working days. Shipping is available across Cairo, Giza, October & New Cairo."
    );
    expect(policyText).toContain("CANCELLATIONS");
    expect(policyText).toContain(
      "In order to change or cancel your order, you need to contact us as soon as possible since all dispatched orders are not subjected to change or cancellation."
    );
    expect(policyText).toContain("REFUND POLICY");
    expect(policyText).toContain(
      "You may request a refund within 7 days of receiving your order. To be eligible for a refund, the item must be unused, in its original packaging, in the same condition that you received it. Refunds will be processed after we receive and inspect the returned item. Shipping fees (if any) are non-refundable."
    );
    expect(policyText).toContain("RETURN & EXCHANGE POLICY");
    expect(policyText).toContain(
      "You may request a return or exchange within 2 days of receiving your order. Items must be in their original condition, unworn, and with all tags attached. Returns or exchanges are only accepted if the request is made within the 2-day window. Customers are responsible for return shipping unless the item is defective or the wrong product was sent."
    );

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const homeBroken = await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll("img"));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
                img.addEventListener("load", res, { once: true });
                img.addEventListener("error", res, { once: true });
              })
        )
      );
      return imgs
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.src);
    });
    expect(homeBroken).toEqual([]);

    // Toggle to Arabic & RTL
    await page.getByTestId("lang-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("#how-it-works")).toContainText(
      "كيف تطلب لدفعتك"
    );

    // Toggle back to English & LTR
    await page.getByTestId("lang-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    // Check Size Guide exact confirmed numbers, TBD marks for FW25 Hoodie Set, and tables-only rendering (0 diagram images)
    await page.goto("/size-guide");
    await expect(page.getByTestId("swiss-page-header")).toBeVisible();
    await expect(page.locator("main img")).toHaveCount(0);
    await expect(page.locator("main table")).toHaveCount(7);
    const mainText = await page.locator("main").innerText();
    // Zip-ups
    expect(mainText).toContain("65");
    expect(mainText).toContain("73");
    expect(mainText).toContain("67");
    expect(mainText).toContain("75");
    expect(mainText).toContain("69");
    expect(mainText).toContain("76");
    // Ringer Tee
    expect(mainText).toContain("52");
    expect(mainText).toContain("68.5");
    expect(mainText).toContain("20.5");
    expect(mainText).toContain("48");
    expect(mainText).toContain("21.5");
    // Baby Tee
    expect(mainText).toContain("37-42");
    expect(mainText).toContain("28-33");
    expect(mainText).toContain("51");
    expect(mainText).toContain("39-44");
    expect(mainText).toContain("53");
    // Sweatpants
    expect(mainText).toContain("72.5");
    expect(mainText).toContain("31.5");
    expect(mainText).toContain("106.5");
    expect(mainText).toContain("42");
    // Crewnecks & General Tee
    expect(mainText).toContain("66.5");
    expect(mainText).toContain("56.5");
    expect(mainText).toContain("XS–S");
    // FW25 Hoodie Set still TBC
    expect(mainText).toContain("To be confirmed by owner");

    // Check /shop renders 5 real-photo products (13 images total, zero baby tees) whether connected to live Supabase or preview slots
    await page.goto("/shop");
    await expect(page.getByTestId("swiss-page-header")).toBeVisible();
    await expect(
      page.locator('[data-testid^="product-card-"], [data-testid^="product-slot-"]')
    ).toHaveCount(5, { timeout: 15000 });
    await expect(page.getByTestId("product-card-black-baby-tee")).toHaveCount(0);
    await expect(page.getByTestId("product-card-white-baby-tee")).toHaveCount(0);
    await expect(page.getByTestId("product-slot-black-baby-tee")).toHaveCount(0);
    await expect(page.getByTestId("product-slot-white-baby-tee")).toHaveCount(0);
    await expect(page.locator("main img")).toHaveCount(9);

    // Check mobile viewport (390x844) across public routes for horizontal overflow
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ["/", "/shop", "/size-guide"]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `Mobile horizontal overflow on ${route}`).toBe(false);
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("shop and product pages render all 5 starter products dynamically with multi-photo carousels and reflect live price changes", async ({
    page,
  }) => {
    const port = 3015;
    const serverProc: ChildProcess = spawn(
      "npx",
      ["next", "dev", "-p", String(port), "-H", "127.0.0.1"],
      {
        cwd: ROOT,
        env: {
          ...process.env,
          NEXT_PUBLIC_SUPABASE_URL: "https://test-batch.supabase.co",
          NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
        },
        stdio: "ignore",
      }
    );

    try {
      await waitForServer(`http://127.0.0.1:${port}/shop`);

      let dynamicBluePrice = 600;

      await page.route(
        "https://test-batch.supabase.co/rest/v1/**",
        async (route) => {
          const reqUrl = new URL(route.request().url());
          const pathname = reqUrl.pathname;

          if (pathname.endsWith("/products")) {
            const slugParam = reqUrl.searchParams.get("slug");
            const payload = TEST_PRODUCTS.map((p) =>
              p.slug === "blue-striped-shirt"
                ? { ...p, base_price_egp: dynamicBluePrice }
                : p
            );
            if (slugParam?.startsWith("eq.")) {
              const target = slugParam.slice(3);
              const found = payload.find((p) => p.slug === target) ?? null;
              await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify(found),
              });
              return;
            }
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify(payload),
            });
            return;
          }

          if (pathname.endsWith("/product_variants")) {
            const productIdParam = reqUrl.searchParams.get("product_id");
            if (productIdParam === "eq.11111111-1111-1111-1111-111111111111") {
              await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify([
                  {
                    id: "v-s",
                    product_id: "11111111-1111-1111-1111-111111111111",
                    size: "S",
                    colour: "Brown-white",
                    blank_type: "standard",
                    price_egp: 550,
                    stock: 10,
                  },
                  {
                    id: "v-m",
                    product_id: "11111111-1111-1111-1111-111111111111",
                    size: "M",
                    colour: "Brown-white",
                    blank_type: "standard",
                    price_egp: 550,
                    stock: 10,
                  },
                ]),
              });
              return;
            }
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify([]),
            });
            return;
          }

          if (pathname.endsWith("/price_tiers")) {
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify([
                {
                  id: "tier-1",
                  product_id: "11111111-1111-1111-1111-111111111111",
                  min_qty: 25,
                  price_egp: 490,
                },
              ]),
            });
            return;
          }

          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify([]),
          });
        }
      );

      await page.goto(`http://127.0.0.1:${port}/shop`);
      await expect(page.locator('[data-testid^="product-card-"]')).toHaveCount(5);
      for (const p of TEST_PRODUCTS) {
        await expect(page.getByTestId(`product-card-${p.slug}`)).toBeVisible();
      }
      await expect(page.getByTestId("product-card-black-baby-tee")).toHaveCount(0);
      await expect(page.getByTestId("product-card-white-baby-tee")).toHaveCount(0);
      await expect(page.getByTestId("price-tbc-fw25-hoodie-set-brown")).toContainText(
        "Price TBC"
      );
      await expect(page.getByTestId("price-tbc-fw25-hoodie-set-black")).toContainText(
        "Price TBC"
      );

      // Verify desktop carousel controls on blue-striped-shirt (2 studio shots), fw25-hoodie-set-black (first 2), & ringer tees (2 each)
      await expect(
        page.getByTestId("carousel-blue-striped-shirt-counter")
      ).toContainText("1 / 2");
      await page.getByTestId("carousel-blue-striped-shirt-next").click();
      await expect(
        page.getByTestId("carousel-blue-striped-shirt-counter")
      ).toContainText("2 / 2");
      await page.getByTestId("carousel-blue-striped-shirt-dot-0").click();
      await expect(
        page.getByTestId("carousel-blue-striped-shirt-counter")
      ).toContainText("1 / 2");
      await expect(
        page.getByTestId("carousel-brown-white-ringer-t-shirt-counter")
      ).toContainText("1 / 2");
      await expect(
        page.getByTestId("carousel-white-olive-ringer-t-shirt-counter")
      ).toContainText("1 / 2");
      await page.getByTestId("carousel-white-olive-ringer-t-shirt-next").click();
      await expect(
        page.getByTestId("carousel-white-olive-ringer-t-shirt-counter")
      ).toContainText("2 / 2");
      await expect(
        page.getByTestId("carousel-white-olive-ringer-t-shirt-placeholder-1")
      ).toContainText("Placeholder photo");
      await expect(
        page.getByTestId("carousel-fw25-hoodie-set-black-counter")
      ).toContainText("1 / 2");

      const shopBrokenImages = await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        for (const img of imgs) {
          img.scrollIntoView({ behavior: "instant", block: "center" });
          if (!img.complete) {
            await Promise.race([
              new Promise((res) => {
                img.addEventListener("load", res, { once: true });
                img.addEventListener("error", res, { once: true });
              }),
              new Promise((res) => setTimeout(res, 5000)),
            ]);
          }
        }
        return imgs
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.src);
      });
      expect(shopBrokenImages).toEqual([]);
      const shopProductImgSrcs = await page
        .locator("main img")
        .evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).src));
      expect(shopProductImgSrcs).toHaveLength(9);
      const shopImgPaths = shopProductImgSrcs.map((s) => new URL(s).pathname);
      expect(shopImgPaths).toContain(
        "/images/placeholders/ringer-tee-white-olive-placeholder-clean.jpg"
      );
      expect(shopImgPaths).not.toContain("/images/products/blue-striped-shirt-3.jpg");
      expect(shopImgPaths).not.toContain("/images/products/blue-striped-shirt-4.jpg");
      expect(shopImgPaths).not.toContain("/images/products/white-olive-ringer-t-shirt-2.jpg");
      expect(shopImgPaths).not.toContain("/images/products/fw25-hoodie-set-black-3.jpg");
      expect(shopImgPaths).not.toContain("/images/products/fw25-hoodie-set-black-4.jpg");
      for (const src of shopProductImgSrcs) {
        expect(src).toMatch(/\.jpg$/);
      }
      await expect(
        page.getByTestId("product-card-blue-striped-shirt")
      ).toContainText("LE 600");

      // Simulate DB price update and reload to prove dynamic Supabase reads
      dynamicBluePrice = 645;
      await page.reload();
      await expect(
        page.getByTestId("product-card-blue-striped-shirt")
      ).toContainText("LE 645");

      // Open brown-white ringer detail page (2-photo carousel + thumbnails)
      await page
        .getByTestId("product-card-brown-white-ringer-t-shirt")
        .getByRole("link")
        .click();
      await expect(page.locator("h1")).toContainText(
        "Brown-white Ringer T-shirt"
      );
      await expect(page.getByTestId("product-carousel-counter")).toContainText("1 / 2");
      await page.getByTestId("product-carousel-next").click();
      await expect(page.getByTestId("product-carousel-counter")).toContainText("2 / 2");
      await expect(page.getByTestId("product-thumbnail-strip")).toBeVisible();
      await expect(page.getByRole("button", { name: /S · Brown-white/ })).toBeVisible();
      await expect(page.locator("main")).toContainText("LE 490");

      // Open blue striped shirt detail page (2 studio photos only)
      await page.goto(`http://127.0.0.1:${port}/product?slug=blue-striped-shirt`);
      await expect(page.getByTestId("product-carousel-counter")).toContainText("1 / 2");
      await expect(page.getByTestId("product-thumbnail-strip")).toBeVisible();

      // Open unpriced FW25 Hoodie Set detail page -> shows Price TBC + quote CTA + loaded image
      await page.goto(`http://127.0.0.1:${port}/product?slug=fw25-hoodie-set-brown`);
      await expect(page.getByTestId("product-price-tbc")).toContainText("Price TBC");
      await expect(page.getByTestId("request-quote-cta")).toBeVisible();
      const detailBroken = await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        await Promise.all(
          imgs.map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise((res) => {
                  img.addEventListener("load", res, { once: true });
                  img.addEventListener("error", res, { once: true });
                })
          )
        );
        return imgs
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.src);
      });
      expect(detailBroken).toEqual([]);
    } finally {
      serverProc.kill("SIGTERM");
    }
  });
});
