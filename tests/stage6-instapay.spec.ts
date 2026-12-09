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

test.describe("Stage 6: InstaPay-only checkout, private receipt upload & admin confirmation", () => {
  test("checkout and payments never expose non-InstaPay methods or mark paid from client code", () => {
    const files = [
      "src/lib/supabase/payments.ts",
      "src/app/checkout/page.tsx",
    ];
    for (const rel of files) {
      const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
      expect(content).not.toMatch(/vodafone\s*cash/i);
      expect(content).not.toMatch(/cash\s*on\s*delivery/i);
      expect(content).not.toMatch(/paymob/i);
      expect(content).not.toMatch(/paid_status\s*:\s*["']paid["']/i);
    }
  });

  test("receipt upload stays awaiting_verification, non-admin mark-paid fails 403, logged-out bucket URL denied, admin confirms paid", async ({
    page,
  }) => {
    const port = 3018;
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
      await waitForServer(`http://127.0.0.1:${port}/checkout`);

      let currentRole: "none" | "customer" | "admin" = "none";
      const uploadedReceipts = new Map<string, Buffer>();
      const orderState = {
        id: "ord-6001",
        code: "BCH-6001AA",
        user_id: null,
        customer_name: "Salma",
        customer_phone: "01012345678",
        customer_phone_normalized: "01012345678",
        university: "AUC",
        faculty: "CS",
        batch_year: "2026",
        design_file_path: "orders/BCH-6001AA/design/art.png",
        receipt_file_path: "",
        address: "New Cairo",
        notes: "",
        discount_code: null,
        discount_percent: 0,
        status: "new",
        deposit_percent: 50,
        total_egp: 1100,
        deposit_due_egp: 550,
        paid_status: "unpaid",
        payment_method: "instapay",
        paid_confirmed_at: null as string | null,
        paid_confirmed_by: null as string | null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const tinyPng = Buffer.from(
        "89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c4944415408d763f8cfc000000301010018dd8db00000000049454e44ae426082",
        "hex"
      );

      await page.route("https://test-batch.supabase.co/**", async (route) => {
        const reqUrl = new URL(route.request().url());
        const pathname = reqUrl.pathname;

        // Private bucket direct public URL MUST be denied
        if (pathname.startsWith("/storage/v1/object/public/payment-receipts/")) {
          await route.fulfill({
            status: 403,
            contentType: "application/json",
            body: JSON.stringify({ error: "Bucket is private" }),
          });
          return;
        }

        // Upload receipt to private bucket
        if (
          pathname.startsWith("/storage/v1/object/payment-receipts/") &&
          route.request().method() === "POST"
        ) {
          const objectPath = pathname.split(
            "/storage/v1/object/payment-receipts/"
          )[1];
          uploadedReceipts.set(objectPath, tinyPng);
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ Key: `payment-receipts/${objectPath}` }),
          });
          return;
        }

        // Signed URL generation for admin thumbnail
        if (pathname.startsWith("/storage/v1/object/sign/payment-receipts/")) {
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ error: "Forbidden" }) });
            return;
          }
          const objectPath = pathname.split(
            "/storage/v1/object/sign/payment-receipts/"
          )[1];
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              signedURL: `/object/sign/payment-receipts/${objectPath}?token=admin-only-signed`,
            }),
          });
          return;
        }

        // Serve signed receipt image
        if (
          pathname.startsWith("/storage/v1/object/sign/payment-receipts/") ||
          (pathname.includes("/payment-receipts/") &&
            reqUrl.searchParams.get("token") === "admin-only-signed")
        ) {
          await route.fulfill({
            status: 200,
            contentType: "image/png",
            body: tinyPng,
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/settings")) {
          const keyFilter = reqUrl.searchParams.get("key");
          if (keyFilter === "eq.instapay_details") {
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify({
                value_json: {
                  handle: "batch@instapay",
                  number: "01000000000",
                  qr_path: "",
                },
              }),
            });
            return;
          }
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ value_json: { percent: 50 } }),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/get_order_by_code_and_phone")) {
          const body = route.request().postDataJSON() as {
            p_code: string;
            p_phone: string;
          };
          const matched =
            body.p_code.toUpperCase() === orderState.code &&
            body.p_phone === orderState.customer_phone;
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(
              matched
                ? {
                    order: orderState,
                    items: [],
                    size_entries: [],
                    proofs: [],
                  }
                : null
            ),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/attach_payment_receipt")) {
          const body = route.request().postDataJSON() as {
            p_code: string;
            p_phone: string;
            p_receipt_path: string;
          };
          if (
            body.p_code.toUpperCase() !== orderState.code ||
            body.p_phone !== orderState.customer_phone
          ) {
            await route.fulfill({ status: 403, body: JSON.stringify({ error: "Forbidden" }) });
            return;
          }
          orderState.receipt_file_path = body.p_receipt_path;
          orderState.paid_status = "awaiting_verification";
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              code: orderState.code,
              paid_status: orderState.paid_status,
              receipt_file_path: orderState.receipt_file_path,
            }),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/admin_confirm_payment")) {
          if (currentRole !== "admin") {
            await route.fulfill({
              status: 403,
              contentType: "application/json",
              body: JSON.stringify({
                code: "42501",
                message: "Forbidden: admin role required",
              }),
            });
            return;
          }
          orderState.paid_status = "paid";
          orderState.paid_confirmed_at = new Date().toISOString();
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(orderState),
          });
          return;
        }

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

        if (pathname.endsWith("/rest/v1/rpc/get_my_admin_status")) {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(currentRole === "admin"),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/orders")) {
          if (currentRole !== "admin") {
            await route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
            return;
          }
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify([orderState]),
          });
          return;
        }

        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([]),
        });
      });

      // 1. Checkout loads InstaPay details from settings
      await page.goto(`http://127.0.0.1:${port}/checkout?code=BCH-6001AA`);
      await expect(page.locator("main")).toContainText("INSTAPAY ONLY");
      await expect(page.locator("main")).toContainText("batch@instapay");

      await page.fill("#checkout-phone", "01012345678");
      await page.getByRole("button", { name: "Load Order for Payment" }).click();
      await expect(page.getByTestId("checkout-paid-status")).toContainText(
        "Unpaid"
      );

      // 2. Reject non-image receipt file
      await page.setInputFiles("#receipt-file", {
        name: "fake-receipt.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("not an image"),
      });
      await page.getByRole("button", { name: "Submit Receipt Evidence" }).click();
      await expect(page.getByTestId("receipt-error")).toContainText(
        "PNG, JPG, or WEBP"
      );

      // 3. Upload valid receipt PNG -> stays awaiting_verification (NEVER paid)
      await page.setInputFiles("#receipt-file", {
        name: "instapay-transfer.png",
        mimeType: "image/png",
        buffer: tinyPng,
      });
      await page.getByRole("button", { name: "Submit Receipt Evidence" }).click();
      await expect(page.getByTestId("checkout-paid-status")).toContainText(
        "Awaiting Verification"
      );
      expect(uploadedReceipts.size).toBe(1);
      const uploadedKey = Array.from(uploadedReceipts.keys())[0];
      expect(uploadedKey).toMatch(
        /^orders\/BCH-6001AA\/receipt\/\d+-instapay-transfer\.png$/
      );

      // 4. NEGATIVE: non-admin direct API call to mark paid fails with 403
      const nonAdminConfirmStatus = await page.evaluate(async () => {
        const res = await fetch(
          "https://test-batch.supabase.co/rest/v1/rpc/admin_confirm_payment",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: "test-anon-key",
            },
            body: JSON.stringify({ p_order_id: "ord-6001" }),
          }
        );
        return res.status;
      });
      expect(nonAdminConfirmStatus).toBe(403);
      expect(orderState.paid_status).toBe("awaiting_verification");

      // 5. NEGATIVE: logged-out direct receipt file URL is denied (403)
      const publicBucketStatus = await page.evaluate(async (key) => {
        const res = await fetch(
          `https://test-batch.supabase.co/storage/v1/object/public/payment-receipts/${key}`
        );
        return res.status;
      }, uploadedKey);
      expect(publicBucketStatus).toBe(403);

      // 6. POSITIVE: Admin signs in, sees receipt thumbnail & awaiting_verification, confirms paid
      await page.goto(`http://127.0.0.1:${port}/admin/login`);
      await page.fill("#admin-email", "owner@example.com");
      await page.fill("#admin-password", "owner-pass");
      await page.getByRole("button", { name: "Sign In" }).click();

      await expect(page).toHaveURL(/\/admin\/?$/);
      await expect(
        page.getByTestId("admin-paid-status-BCH-6001AA")
      ).toContainText("awaiting_verification");
      await expect(
        page.locator('img[alt="Receipt for BCH-6001AA"]')
      ).toBeVisible();

      await page.getByTestId("confirm-paid-BCH-6001AA").click();
      await expect(
        page.getByTestId("admin-paid-status-BCH-6001AA")
      ).toContainText("paid");

      // Customer sees Paid on /track
      await page.goto(`http://127.0.0.1:${port}/track?code=BCH-6001AA`);
      await page.fill("#track-phone", "01012345678");
      await page.getByRole("button", { name: "Track Order" }).click();
      await expect(page.getByTestId("tracked-order-panel")).toContainText(
        "Paid"
      );
    } finally {
      serverProc.kill("SIGTERM");
    }
  });
});
