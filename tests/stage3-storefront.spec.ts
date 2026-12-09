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
    slug: "black-baby-tee",
    name_en: "Black Baby Tee",
    name_ar: "بيبي تي أسود",
    description_en: "Baby tee",
    description_ar: "بيبي تي",
    category: "baby-tees",
    base_price_egp: 350,
    compare_at_price_egp: 450,
    image_paths: [],
    status: "published",
    visible: true,
    featured: false,
    sort_order: 4,
  },
  {
    id: "55555555-5555-5555-5555-555555555555",
    slug: "white-baby-tee",
    name_en: "White Baby Tee",
    name_ar: "بيبي تي أبيض",
    description_en: "Baby tee",
    description_ar: "بيبي تي",
    category: "baby-tees",
    base_price_egp: 350,
    compare_at_price_egp: 450,
    image_paths: [],
    status: "published",
    visible: true,
    featured: false,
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
    }
  });

  test("EN/AR toggle flips RTL, size-guide shows brief numbers only, gallery starts empty with Broke Millionaires credit, and zero mobile overflow", async ({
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
    await expect(page.locator("#gallery img")).toHaveCount(0);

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

    // Check Size Guide exact numbers and TBD marks
    await page.goto("/size-guide");
    const mainText = await page.locator("main").innerText();
    expect(mainText).toContain("65");
    expect(mainText).toContain("73");
    expect(mainText).toContain("67");
    expect(mainText).toContain("75");
    expect(mainText).toContain("69");
    expect(mainText).toContain("76");
    expect(mainText).toContain("To be confirmed by owner");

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

  test("shop and product pages render 5 starter products dynamically from Supabase and reflect live price changes", async ({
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
      for (const p of TEST_PRODUCTS) {
        await expect(page.getByTestId(`product-card-${p.slug}`)).toBeVisible();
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

      // Open product detail page
      await page
        .getByTestId("product-card-brown-white-ringer-t-shirt")
        .getByRole("link")
        .click();
      await expect(page.locator("h1")).toContainText(
        "Brown-white Ringer T-shirt"
      );
      await expect(page.getByRole("button", { name: /S · Brown-white/ })).toBeVisible();
      await expect(page.locator("main")).toContainText("LE 490");
    } finally {
      serverProc.kill("SIGTERM");
    }
  });
});
