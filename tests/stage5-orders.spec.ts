import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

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

test.describe("Stage 5: Bespoke group order, size collection, tiered pricing, tracking", () => {
  test("order, sizes, and track pages never use localStorage as source of truth", () => {
    const filesToCheck = [
      "src/lib/supabase/orders.ts",
      "src/app/order/page.tsx",
      "src/app/sizes/page.tsx",
      "src/app/track/page.tsx",
    ];
    for (const rel of filesToCheck) {
      const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
      expect(content).not.toMatch(/localStorage/i);
    }
  });

  test("full bespoke order -> design upload -> code-only sizes -> tier mutation -> tracking positive/negative", async ({
    page,
  }) => {
    const port = 3017;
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
      await waitForServer(`http://127.0.0.1:${port}/order`);

      let tierUnitPrice = 500;
      const uploadedDesignPaths: string[] = [];

      interface StoredOrder {
        id: string;
        code: string;
        customer_name: string;
        customer_phone: string;
        university: string;
        faculty: string;
        batch_year: string;
        design_file_path: string;
        status: string;
        deposit_percent: number;
        total_egp: number;
        deposit_due_egp: number;
        paid_status: string;
        size_entries: Array<{
          id: string;
          order_id: string;
          name: string;
          size: string;
          qty: number;
          created_at: string;
        }>;
      }

      const dbOrders = new Map<string, StoredOrder>();

      function recomputeOrderTotal(order: StoredOrder) {
        const totalQty = order.size_entries.reduce((sum, e) => sum + e.qty, 0);
        const unit = totalQty >= 2 ? tierUnitPrice : 550;
        order.total_egp = totalQty * unit;
        order.deposit_due_egp = Math.round(order.total_egp * 0.5);
      }

      await page.route("https://test-batch.supabase.co/**", async (route) => {
        const reqUrl = new URL(route.request().url());
        const pathname = reqUrl.pathname;

        if (pathname.includes("/storage/v1/object/design-proofs/")) {
          const objectPath = pathname.split("/storage/v1/object/design-proofs/")[1];
          uploadedDesignPaths.push(objectPath);
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ Key: `design-proofs/${objectPath}` }),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/products")) {
          const product = {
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
          };
          const isSingle = reqUrl.searchParams.has("slug");
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(isSingle ? product : [product]),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/product_variants")) {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify([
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

        if (pathname.endsWith("/rest/v1/rpc/create_bespoke_order")) {
          const body = route.request().postDataJSON() as Record<string, unknown>;
          const code = "BCH-9012AB";
          const order: StoredOrder = {
            id: "ord-1",
            code,
            customer_name: String(body.p_customer_name ?? ""),
            customer_phone: String(body.p_customer_phone ?? ""),
            university: String(body.p_university ?? ""),
            faculty: String(body.p_faculty ?? ""),
            batch_year: String(body.p_batch_year ?? ""),
            design_file_path: String(body.p_design_file_path ?? ""),
            status: "new",
            deposit_percent: 50,
            total_egp: 0,
            deposit_due_egp: 0,
            paid_status: "unpaid",
            size_entries: [
              {
                id: "se-1",
                order_id: "ord-1",
                name: String(body.p_customer_name ?? ""),
                size: String(body.p_initial_size ?? "M"),
                qty: Number(body.p_initial_qty ?? 1),
                created_at: new Date().toISOString(),
              },
            ],
          };
          recomputeOrderTotal(order);
          dbOrders.set(code, order);

          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              order_id: order.id,
              code: order.code,
              total_egp: order.total_egp,
              status: order.status,
              paid_status: order.paid_status,
            }),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/get_order_size_sheet")) {
          const body = route.request().postDataJSON() as { p_code: string };
          const order = dbOrders.get(body.p_code.toUpperCase()) ?? null;
          if (order) recomputeOrderTotal(order);
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(
              order
                ? {
                    code: order.code,
                    university: order.university,
                    faculty: order.faculty,
                    batch_year: order.batch_year,
                    total_egp: order.total_egp,
                    size_entries: order.size_entries,
                  }
                : null
            ),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/add_size_entry_by_code")) {
          const body = route.request().postDataJSON() as {
            p_code: string;
            p_name: string;
            p_size: string;
            p_qty: number;
          };
          const order = dbOrders.get(body.p_code.toUpperCase());
          if (!order) {
            await route.fulfill({ status: 404, body: JSON.stringify({ message: "Not found" }) });
            return;
          }
          order.size_entries.push({
            id: `se-${order.size_entries.length + 1}`,
            order_id: order.id,
            name: body.p_name,
            size: body.p_size,
            qty: body.p_qty,
            created_at: new Date().toISOString(),
          });
          recomputeOrderTotal(order);
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              entry_id: `se-${order.size_entries.length}`,
              total_egp: order.total_egp,
            }),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/get_order_by_code_and_phone")) {
          const body = route.request().postDataJSON() as {
            p_code: string;
            p_phone: string;
          };
          const order = dbOrders.get(body.p_code.toUpperCase());
          const matched =
            order && order.customer_phone === body.p_phone ? order : null;
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(
              matched
                ? {
                    order: matched,
                    items: [],
                    size_entries: matched.size_entries,
                    proofs: [],
                  }
                : null
            ),
          });
          return;
        }

        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([]),
        });
      });

      // 1. Place bespoke group order with PNG artwork upload
      await page.goto(`http://127.0.0.1:${port}/order`);
      await page.setInputFiles("#order-design", {
        name: "senior-26.png",
        mimeType: "image/png",
        buffer: Buffer.from("89504e470d0a1a0a", "hex"),
      });
      await page.fill("#order-university", "Cairo University");
      await page.fill("#order-faculty", "Engineering");
      await page.fill("#order-batch-year", "2026");
      await page.fill("#order-name", "Omar");
      await page.fill("#order-phone", "01001234567");
      await page.fill("#order-qty", "1");
      await page.getByRole("button", { name: "Create Batch Order" }).click();

      await expect(page.getByTestId("created-order-code")).toHaveText(
        "BCH-9012AB"
      );
      await expect(page.getByTestId("created-order-total")).toContainText(
        "LE 550"
      );
      expect(uploadedDesignPaths.length).toBe(1);
      expect(uploadedDesignPaths[0]).toMatch(
        /^orders\/draft-[a-z0-9-]+\/design\/senior-26\.png$/
      );

      // 2. Classmate adds size entry by order code only (no login)
      await page.getByRole("link", { name: "Open Classmate Size Sheet" }).click();
      await expect(page).toHaveURL(/\/sizes\?code=BCH-9012AB/);
      await expect(page.getByTestId("sheet-total")).toContainText("LE 550");

      await page.fill("#entry-name", "Nour");
      await page.selectOption("#entry-size", "L");
      await page.fill("#entry-qty", "1");
      await page.getByRole("button", { name: "Add Entry" }).click();

      await expect(page.getByTestId("size-entries-list")).toContainText("Nour");
      // Server tiered price kicked in at qty >= 2 (2 * 500 = 1000)
      await expect(page.getByTestId("sheet-total")).toContainText("LE 1000");

      // Reload & prove persistence + server tier price mutation (not client-computed)
      tierUnitPrice = 475;
      await page.reload();
      await expect(page.getByTestId("size-entries-list")).toContainText("Nour");
      await expect(page.getByTestId("sheet-total")).toContainText("LE 950");

      // 3. Track with wrong phone -> blocked / empty
      await page.goto(`http://127.0.0.1:${port}/track?code=BCH-9012AB`);
      await page.fill("#track-phone", "01009999999");
      await page.getByRole("button", { name: "Track Order" }).click();
      await expect(page.getByTestId("track-not-found")).toBeVisible();
      await expect(page.getByTestId("tracked-order-panel")).toHaveCount(0);

      // 4. Track with correct phone -> status stepper & totals visible
      await page.fill("#track-phone", "01001234567");
      await page.getByRole("button", { name: "Track Order" }).click();
      await expect(page.getByTestId("tracked-order-panel")).toBeVisible();
      await expect(page.getByTestId("order-status-stepper")).toContainText(
        "New"
      );
      await expect(page.getByTestId("tracked-order-panel")).toContainText(
        "LE 950"
      );
      await expect(page.getByTestId("tracked-order-panel")).toContainText(
        "Nour"
      );
    } finally {
      serverProc.kill("SIGTERM");
    }
  });
});
