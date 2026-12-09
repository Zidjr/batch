import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";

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

test.describe("Stage 8: Full Admin Control Room CRUD + Non-Admin 403 Probes", () => {
  test("dashboard paid revenue, product create/edit/delete -> shop sync, discounts/messages/FAQ/settings/CSV, and non-admin 403 probes", async ({
    page,
  }) => {
    const port = 3020;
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
      await waitForServer(`http://127.0.0.1:${port}/admin/login`);

      let currentRole: "none" | "admin" = "none";

      const products: Array<Record<string, unknown>> = [
        {
          id: "prod-1",
          slug: "brown-white-ringer-t-shirt",
          name_en: "Brown-white Ringer T-shirt",
          name_ar: "تيشيرت رينجر بني وأبيض",
          description_en: "",
          description_ar: "",
          category: "ringer-tees",
          base_price_egp: 550,
          compare_at_price_egp: 700,
          image_paths: [],
          status: "published",
          visible: true,
          featured: true,
          sort_order: 1,
        },
      ];

      const orders = [
        {
          id: "ord-paid",
          code: "BCH-8001PD",
          customer_name: "Paid Student",
          customer_phone: "01011110001",
          university: "Cairo University",
          faculty: "Pharmacy",
          batch_year: "2026",
          status: "approved",
          deposit_percent: 50,
          total_egp: 1100,
          deposit_due_egp: 550,
          paid_status: "paid",
          payment_method: "instapay",
          receipt_file_path: "",
          address: "Dokki",
          notes: "Pick up",
          created_at: new Date().toISOString(),
        },
        {
          id: "ord-unpaid",
          code: "BCH-8002UN",
          customer_name: "Unpaid Student",
          customer_phone: "01011110002",
          university: "ASU",
          faculty: "Commerce",
          batch_year: "2026",
          status: "new",
          deposit_percent: 50,
          total_egp: 900,
          deposit_due_egp: 450,
          paid_status: "awaiting_verification",
          payment_method: "instapay",
          receipt_file_path: "",
          address: "",
          notes: "",
          created_at: new Date().toISOString(),
        },
      ];

      const discounts: Array<Record<string, unknown>> = [];
      const faqs: Array<Record<string, unknown>> = [];
      const gallery: Array<Record<string, unknown>> = [];
      const messages = [
        {
          id: "msg-1",
          name: "Youssef",
          phone: "01022223333",
          text: "Need 40 hoodies for Senior CS",
          status: "new",
          created_at: new Date().toISOString(),
        },
      ];
      const settingsMap = new Map<string, Record<string, unknown>>([
        ["whatsapp_number", { key: "whatsapp_number", value_json: { number: "201000000000" }, is_public: true }],
        ["instapay_details", { key: "instapay_details", value_json: { handle: "batch@instapay", number: "01000000000", qr_path: "" }, is_public: true }],
        ["deposit_percent", { key: "deposit_percent", value_json: { percent: 50 }, is_public: true }],
      ]);

      await page.route("https://test-batch.supabase.co/**", async (route) => {
        const req = route.request();
        const reqUrl = new URL(req.url());
        const pathname = reqUrl.pathname;
        const method = req.method();

        if (pathname.endsWith("/auth/v1/token")) {
          currentRole = "admin";
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              access_token: "admin-jwt",
              token_type: "bearer",
              expires_in: 3600,
              refresh_token: "refresh-token",
              user: {
                id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
                email: "owner@example.com",
                app_metadata: { role: "admin" },
                aud: "authenticated",
                role: "authenticated",
              },
            }),
          });
          return;
        }

        if (pathname.endsWith("/auth/v1/user")) {
          if (currentRole !== "admin") {
            await route.fulfill({ status: 401, body: JSON.stringify({ message: "Not logged in" }) });
            return;
          }
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
              email: "owner@example.com",
              app_metadata: { role: "admin" },
              aud: "authenticated",
              role: "authenticated",
            }),
          });
          return;
        }

        if (pathname.endsWith("/auth/v1/logout")) {
          currentRole = "none";
          await route.fulfill({ status: 204, body: "" });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/get_my_admin_status")) {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(currentRole === "admin"),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/order_items")) {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(
              currentRole === "admin"
                ? [
                    {
                      id: "item-1",
                      order_id: "ord-paid",
                      product_id: "prod-1",
                      variant_id: null,
                      size: "M",
                      qty: 2,
                      unit_price_egp: 550,
                    },
                  ]
                : []
            ),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/size_entries")) {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(
              currentRole === "admin"
                ? [
                    {
                      id: "sz-1",
                      order_id: "ord-paid",
                      name: "Salma",
                      size: "M",
                      qty: 2,
                      created_at: new Date().toISOString(),
                    },
                  ]
                : []
            ),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/orders")) {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(currentRole === "admin" ? orders : []),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/products")) {
          if (method === "GET") {
            const visFilter = reqUrl.searchParams.get("visible");
            const out =
              visFilter === "eq.true"
                ? products.filter((p) => p.visible === true)
                : products;
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify(out),
            });
            return;
          }
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ message: "Forbidden" }) });
            return;
          }
          if (method === "POST") {
            const body = req.postDataJSON() as Record<string, unknown>;
            const created = { id: `prod-${products.length + 1}`, ...body };
            products.push(created);
            await route.fulfill({
              status: 201,
              contentType: "application/json",
              body: JSON.stringify(created),
            });
            return;
          }
          if (method === "PATCH") {
            const idFilter = reqUrl.searchParams.get("id")?.replace("eq.", "");
            const body = req.postDataJSON() as Record<string, unknown>;
            const target = products.find((p) => p.id === idFilter);
            if (target) Object.assign(target, body);
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify(target ?? null),
            });
            return;
          }
          if (method === "DELETE") {
            const idFilter = reqUrl.searchParams.get("id")?.replace("eq.", "");
            const idx = products.findIndex((p) => p.id === idFilter);
            if (idx >= 0) products.splice(idx, 1);
            await route.fulfill({ status: 204, body: "" });
            return;
          }
        }

        if (pathname.endsWith("/rest/v1/discount_codes")) {
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ message: "Forbidden" }) });
            return;
          }
          if (method === "GET") {
            await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(discounts) });
            return;
          }
          if (method === "POST") {
            const body = req.postDataJSON() as Record<string, unknown>;
            const created = { id: `dc-${discounts.length + 1}`, used_count: 0, ...body };
            discounts.push(created);
            await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(created) });
            return;
          }
        }

        if (pathname.endsWith("/rest/v1/messages")) {
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ message: "Forbidden" }) });
            return;
          }
          await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(messages) });
          return;
        }

        if (pathname.endsWith("/rest/v1/faqs")) {
          if (method === "GET") {
            await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(faqs) });
            return;
          }
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ message: "Forbidden" }) });
            return;
          }
          if (method === "POST") {
            const body = req.postDataJSON() as Record<string, unknown>;
            faqs.push({ id: `faq-${faqs.length + 1}`, ...body });
            await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(faqs[faqs.length - 1]) });
            return;
          }
        }

        if (pathname.endsWith("/rest/v1/gallery_items")) {
          if (method === "GET") {
            await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(gallery) });
            return;
          }
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ message: "Forbidden" }) });
            return;
          }
          if (method === "POST") {
            const body = req.postDataJSON() as Record<string, unknown>;
            const created = { id: `gal-${gallery.length + 1}`, ...body };
            gallery.push(created);
            await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(created) });
            return;
          }
        }

        if (pathname.endsWith("/rest/v1/rpc/admin_transition_order_status")) {
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ message: "Forbidden" }) });
            return;
          }
          const body = req.postDataJSON() as { p_order_id: string; p_next_status: string };
          const target = orders.find((o) => o.id === body.p_order_id);
          if (target) target.status = body.p_next_status;
          await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(target ?? null) });
          return;
        }

        if (pathname.endsWith("/rest/v1/settings")) {
          if (method === "GET") {
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify(Array.from(settingsMap.values())),
            });
            return;
          }
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ message: "Forbidden" }) });
            return;
          }
          if (method === "POST") {
            const body = req.postDataJSON() as { key: string; value_json: Record<string, unknown>; is_public: boolean };
            settingsMap.set(body.key, body);
            await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(body) });
            return;
          }
        }

        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) });
      });

      // 0. Public storefront has NO /admin link and HAS direct WhatsApp button (+20 122 269 6632)
      await page.goto(`http://127.0.0.1:${port}/`);
      await expect(page.locator('a[href*="/admin"]')).toHaveCount(0);
      await expect(page.getByTestId("whatsapp-direct-cta")).toBeVisible();
      await expect(page.getByTestId("footer-whatsapp-cta")).toHaveAttribute(
        "href",
        "https://wa.me/201222696632"
      );

      // Admin logs in
      await page.goto(`http://127.0.0.1:${port}/admin/login`);
      await page.fill("#admin-email", "owner@example.com");
      await page.fill("#admin-password", "owner-pass");
      await page.getByRole("button", { name: "Sign In" }).click();
      await expect(page).toHaveURL(/\/admin\/?$/);

      // 1. Dashboard shows PAID-ONLY revenue (1100, NOT 2000) and Start Batch Requests count (1)
      await expect(page.getByTestId("dashboard-paid-revenue")).toHaveText("LE 1100");
      await expect(page.getByTestId("dashboard-start-requests")).toHaveText("1");

      // Filter Start Batch Requests (new) and update phase to proof_sent
      await page.getByTestId("orders-bucket-requests").click();
      await expect(page.getByTestId("admin-order-BCH-8002UN")).toBeVisible();
      await expect(page.getByTestId("admin-order-BCH-8001PD")).toHaveCount(0);
      await page.getByTestId("phase-select-BCH-8002UN").selectOption("proof_sent");
      await page.getByTestId("apply-phase-BCH-8002UN").click();
      await page.getByTestId("orders-bucket-all").click();
      await expect(page.getByTestId("admin-order-status-BCH-8002UN")).toHaveText("proof_sent");

      // Export Orders CSV
      await page.getByTestId("export-orders-csv").click();
      await expect(page.getByTestId("exported-csv-preview")).toContainText("BCH-8001PD");

      // Print Invoice preview & window.print() trigger
      await page.evaluate(() => {
        (window as unknown as { __printCalled?: number }).__printCalled = 0;
        window.print = () => {
          (window as unknown as { __printCalled: number }).__printCalled += 1;
        };
      });
      await page.getByTestId("print-invoice-BCH-8001PD").click();
      const invoiceModal = page.getByTestId("invoice-preview-modal");
      await expect(invoiceModal).toBeVisible();
      await expect(invoiceModal).toContainText("BATCH");
      await expect(page.getByTestId("invoice-order-code")).toHaveText("BCH-8001PD");
      await expect(invoiceModal).toContainText("Paid Student");
      await expect(invoiceModal).toContainText("Cairo University");
      await expect(invoiceModal).toContainText("Brown-white Ringer T-shirt");
      await expect(invoiceModal).toContainText("M: 2");
      await expect(invoiceModal).toContainText("Salma");
      await expect(page.getByTestId("invoice-total")).toHaveText("LE 1100");
      await expect(page.getByTestId("invoice-deposit")).toHaveText("LE 550");
      await expect(page.getByTestId("invoice-balance")).toHaveText("LE 550");
      await expect(page.getByTestId("invoice-paid-status")).toContainText("Paid (Confirmed)");
      await page.getByTestId("invoice-trigger-print").click();
      const printCount = await page.evaluate(
        () => (window as unknown as { __printCalled: number }).__printCalled
      );
      expect(printCount).toBe(1);
      await page.getByTestId("invoice-close-btn").click();
      await expect(invoiceModal).toHaveCount(0);

      // 2. Products CRUD: Create -> verify on /shop -> Edit price -> verify on /shop -> Delete -> gone from /shop while orders remain
      await page.getByTestId("admin-tab-products").click();
      const form = page.getByTestId("new-product-form");
      await form.locator('input[placeholder*="Slug"]').fill("senior-zip-hoodie");
      await form.locator('input[placeholder="Name (English)"]').fill("Senior Zip Hoodie");
      await form.locator('input[placeholder="Name (Arabic)"]').fill("هودي سحاب للتخرج");
      await form.locator('input[placeholder="Base Price (EGP)"]').fill("750");
      await form.getByRole("button", { name: "Create Product" }).click();
      await expect(page.getByTestId("admin-product-senior-zip-hoodie")).toBeVisible();

      // Create discount code
      await page.getByTestId("new-discount-code").fill("GRAD10");
      await page.getByTestId("create-discount-btn").click();
      await expect(page.locator("main")).toContainText("GRAD10 (10% off");

      // Check /shop shows newly created product
      await page.goto(`http://127.0.0.1:${port}/shop`);
      await expect(page.getByTestId("product-card-senior-zip-hoodie")).toContainText("LE 750");

      // Edit price in Admin -> verify /shop updates
      await page.goto(`http://127.0.0.1:${port}/admin`);
      await page.getByTestId("admin-tab-products").click();
      await page.getByTestId("edit-price-senior-zip-hoodie").fill("790");
      await page.getByTestId("save-product-senior-zip-hoodie").click();

      await page.goto(`http://127.0.0.1:${port}/shop`);
      await expect(page.getByTestId("product-card-senior-zip-hoodie")).toContainText("LE 790");

      // Delete product with confirmation -> gone from /shop, past order still exists
      await page.goto(`http://127.0.0.1:${port}/admin`);
      await page.getByTestId("admin-tab-products").click();
      await page.getByTestId("delete-product-senior-zip-hoodie").click();
      await page.getByTestId("confirm-delete-product-senior-zip-hoodie").click();
      await expect(page.getByTestId("admin-product-senior-zip-hoodie")).toHaveCount(0);

      await page.getByTestId("admin-tab-orders").click();
      await expect(page.getByTestId("admin-order-BCH-8001PD")).toBeVisible();

      // 3. Messages inbox with WhatsApp link
      await page.getByTestId("admin-tab-messages").click();
      const waLink = page.getByRole("link", { name: "Reply via WhatsApp" });
      await expect(waLink).toHaveAttribute("href", "https://wa.me/201022223333");

      // 4. Past Batches + Bilingual FAQ creation
      await page.getByTestId("admin-tab-content").click();
      await page.getByTestId("gallery-batch-label").fill("AUC CS 2026");
      await page.getByTestId("gallery-image-path").fill("/images/gallery/batch-01.jpg");
      await page.getByTestId("gallery-caption-en").fill("AUC CS senior hoodies");
      await page.getByTestId("gallery-caption-ar").fill("هوديز دفعة حاسبات الجامعة الأمريكية");
      await page.getByTestId("add-gallery-btn").click();
      await expect(page.locator("main")).toContainText("AUC CS 2026");

      await page.getByTestId("faq-question-en").fill("How long does production take?");
      await page.getByTestId("faq-question-ar").fill("كم يستغرق التصنيع؟");
      await page.getByTestId("faq-answer-en").fill("14 days after proof approval.");
      await page.getByTestId("faq-answer-ar").fill("١٤ يوماً بعد اعتماد البروفة.");
      await page.getByTestId("add-faq-btn").click();
      await expect(page.locator("main")).toContainText("How long does production take?");

      // 5. Settings save
      await page.getByTestId("admin-tab-settings").click();
      await page.getByTestId("setting-instapay-handle").fill("batch-cairo@instapay");
      await page.getByTestId("save-settings-btn").click();
      await expect(page.getByTestId("settings-saved-notice")).toBeVisible();

      // Sign out and run NEGATIVE non-admin 403 probes on admin mutations
      await page.getByTestId("admin-signout").click();
      await expect(page).toHaveURL(/\/admin\/login/);

      const probes = await page.evaluate(async () => {
        const headers = {
          "Content-Type": "application/json",
          apikey: "test-anon-key",
        };
        const prodPost = await fetch("https://test-batch.supabase.co/rest/v1/products", {
          method: "POST",
          headers,
          body: JSON.stringify({ slug: "hacked", base_price_egp: 1 }),
        });
        const dcPost = await fetch("https://test-batch.supabase.co/rest/v1/discount_codes", {
          method: "POST",
          headers,
          body: JSON.stringify({ code: "FREE100", percent: 100 }),
        });
        const setPost = await fetch("https://test-batch.supabase.co/rest/v1/settings", {
          method: "POST",
          headers,
          body: JSON.stringify({ key: "instapay_details", value_json: { handle: "hacker" }, is_public: true }),
        });
        const galPost = await fetch("https://test-batch.supabase.co/rest/v1/gallery_items", {
          method: "POST",
          headers,
          body: JSON.stringify({ batch_label: "Hacked", image_path: "/x.jpg" }),
        });
        return {
          prodStatus: prodPost.status,
          dcStatus: dcPost.status,
          setStatus: setPost.status,
          galStatus: galPost.status,
        };
      });

      expect(probes.prodStatus).toBe(403);
      expect(probes.dcStatus).toBe(403);
      expect(probes.setStatus).toBe(403);
      expect(probes.galStatus).toBe(403);
    } finally {
      serverProc.kill("SIGTERM");
    }
  });
});
