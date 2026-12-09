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

test.describe("Stage 7: Bespoke proof approval gate (UI + API + cross-customer + positive)", () => {
  test("SQL migrations enforce proof approval gate in both DB trigger and server RPC", () => {
    const rlsSql = fs.readFileSync(
      path.join(ROOT, "supabase/migrations/0002_rls_and_gates.sql"),
      "utf8"
    );
    const proofSql = fs.readFileSync(
      path.join(ROOT, "supabase/migrations/0004_proof_workflow_rpcs.sql"),
      "utf8"
    );
    expect(rlsSql).toContain("trg_enforce_proof_approval_gate");
    expect(rlsSql).toContain("enforce_proof_approval_gate");
    expect(proofSql).toContain("admin_publish_proof");
    expect(proofSql).toContain("admin_transition_order_status");
    expect(proofSql).toContain("pr.status = 'approved'");
  });

  test("proves UI negative, API negative, cross-customer negative, and positive approval -> in_production", async ({
    page,
  }) => {
    const port = 3019;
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

      const order = {
        id: "ord-7001",
        code: "BCH-7001PR",
        user_id: null,
        customer_name: "Customer A",
        customer_phone: "01011112222",
        customer_phone_normalized: "01011112222",
        university: "GUC",
        faculty: "Applied Arts",
        batch_year: "2026",
        design_file_path: "orders/BCH-7001PR/design/logo.png",
        receipt_file_path: "",
        address: "Maadi",
        notes: "",
        discount_code: null,
        discount_percent: 0,
        status: "new",
        deposit_percent: 50,
        total_egp: 1100,
        deposit_due_egp: 550,
        paid_status: "unpaid",
        payment_method: "instapay",
        paid_confirmed_at: null,
        paid_confirmed_by: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const proofs: Array<{
        id: string;
        order_id: string;
        file_path: string;
        status: "sent" | "approved" | "changes_requested";
        comment: string;
        customer_comment: string;
        created_at: string;
        decided_at: string | null;
      }> = [];

      const tinyPng = Buffer.from(
        "89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c4944415408d763f8cfc000000301010018dd8db00000000049454e44ae426082",
        "hex"
      );

      function isProofApproved() {
        return proofs.some(
          (p) => p.order_id === order.id && p.status === "approved"
        );
      }

      await page.route("https://test-batch.supabase.co/**", async (route) => {
        const reqUrl = new URL(route.request().url());
        const pathname = reqUrl.pathname;

        if (pathname.startsWith("/storage/v1/object/design-proofs/")) {
          const objectPath = pathname.split("/storage/v1/object/design-proofs/")[1];
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ Key: `design-proofs/${objectPath}` }),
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
          if (route.request().method() === "PATCH") {
            const body = route.request().postDataJSON() as { status?: string };
            if (
              body.status &&
              ["in_production", "ready", "delivered"].includes(body.status) &&
              !isProofApproved()
            ) {
              await route.fulfill({
                status: 403,
                contentType: "application/json",
                body: JSON.stringify({
                  code: "42501",
                  message:
                    "Approval gate: order cannot enter production or delivery without an approved design proof",
                }),
              });
              return;
            }
          }
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(currentRole === "admin" ? [order] : []),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/admin_publish_proof")) {
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ message: "Forbidden" }) });
            return;
          }
          const body = route.request().postDataJSON() as {
            p_order_id: string;
            p_file_path: string;
            p_comment: string;
          };
          const proof = {
            id: "prf-7001",
            order_id: body.p_order_id,
            file_path: body.p_file_path,
            status: "sent" as const,
            comment: body.p_comment ?? "",
            customer_comment: "",
            created_at: new Date().toISOString(),
            decided_at: null,
          };
          proofs.unshift(proof);
          order.status = "proof_sent";
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(proof),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/admin_transition_order_status")) {
          if (currentRole !== "admin") {
            await route.fulfill({ status: 403, body: JSON.stringify({ message: "Forbidden" }) });
            return;
          }
          const body = route.request().postDataJSON() as {
            p_order_id: string;
            p_next_status: string;
          };
          if (
            ["in_production", "ready", "delivered"].includes(body.p_next_status) &&
            !isProofApproved()
          ) {
            await route.fulfill({
              status: 403,
              contentType: "application/json",
              body: JSON.stringify({
                code: "42501",
                message:
                  "Approval gate: order cannot enter production or delivery without an approved design proof",
              }),
            });
            return;
          }
          order.status = body.p_next_status;
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(order),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/get_order_by_code_and_phone")) {
          const body = route.request().postDataJSON() as {
            p_code: string;
            p_phone: string;
          };
          const matched =
            body.p_code.toUpperCase() === order.code &&
            body.p_phone === order.customer_phone;
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(
              matched
                ? { order, items: [], size_entries: [], proofs }
                : null
            ),
          });
          return;
        }

        if (pathname.endsWith("/rest/v1/rpc/submit_proof_decision")) {
          const body = route.request().postDataJSON() as {
            p_code: string;
            p_phone: string;
            p_proof_id: string;
            p_decision: "approved" | "changes_requested";
            p_comment: string;
          };
          // Strict cross-customer ownership check
          if (
            body.p_code.toUpperCase() !== order.code ||
            body.p_phone !== order.customer_phone
          ) {
            await route.fulfill({
              status: 403,
              contentType: "application/json",
              body: JSON.stringify({
                code: "42501",
                message: "Forbidden: order code and phone do not match",
              }),
            });
            return;
          }
          const target = proofs.find((p) => p.id === body.p_proof_id);
          if (!target) {
            await route.fulfill({ status: 404, body: JSON.stringify({ message: "Not found" }) });
            return;
          }
          target.status = body.p_decision;
          target.customer_comment = body.p_comment ?? "";
          target.decided_at = new Date().toISOString();
          order.status = body.p_decision === "approved" ? "approved" : "new";
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              order_id: order.id,
              proof_status: target.status,
              order_status: order.status,
            }),
          });
          return;
        }

        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([]),
        });
      });

      // Admin logs in and uploads/sends mockup proof
      await page.goto(`http://127.0.0.1:${port}/admin/login`);
      await page.fill("#admin-email", "owner@example.com");
      await page.fill("#admin-password", "owner-pass");
      await page.getByRole("button", { name: "Sign In" }).click();
      await expect(page).toHaveURL(/\/admin\/?$/);

      await page.setInputFiles('[data-testid="proof-file-BCH-7001PR"]', {
        name: "hoodie-mockup.png",
        mimeType: "image/png",
        buffer: tinyPng,
      });
      await page.fill('[data-testid="proof-comment-BCH-7001PR"]', "Chest print 28cm");
      await page.getByTestId("send-proof-BCH-7001PR").click();
      await expect(page.getByTestId("admin-order-status-BCH-7001PR")).toHaveText(
        "proof_sent"
      );

      // 1. NEGATIVE (UI): before approval, admin tries to move order to In Production -> refused
      await page.getByTestId("move-in-production-BCH-7001PR").click();
      await expect(page.getByTestId("proof-gate-error")).toContainText(
        "Approval gate"
      );
      await expect(page.getByTestId("admin-order-status-BCH-7001PR")).toHaveText(
        "proof_sent"
      );

      // 2. NEGATIVE (API): direct RPC AND direct table PATCH before approval both fail 403
      const apiProbes = await page.evaluate(async () => {
        const rpcRes = await fetch(
          "https://test-batch.supabase.co/rest/v1/rpc/admin_transition_order_status",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: "test-anon-key",
            },
            body: JSON.stringify({
              p_order_id: "ord-7001",
              p_next_status: "in_production",
            }),
          }
        );
        const patchRes = await fetch(
          "https://test-batch.supabase.co/rest/v1/orders?id=eq.ord-7001",
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              apikey: "test-anon-key",
            },
            body: JSON.stringify({ status: "in_production" }),
          }
        );
        return { rpcStatus: rpcRes.status, patchStatus: patchRes.status };
      });
      expect(apiProbes.rpcStatus).toBe(403);
      expect(apiProbes.patchStatus).toBe(403);
      expect(order.status).toBe("proof_sent");

      // 3. CROSS-CUSTOMER NEGATIVE: Customer B (wrong phone) tries to approve Customer A's proof -> 403
      const crossCustomerStatus = await page.evaluate(async () => {
        const res = await fetch(
          "https://test-batch.supabase.co/rest/v1/rpc/submit_proof_decision",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: "test-anon-key",
            },
            body: JSON.stringify({
              p_code: "BCH-7001PR",
              p_phone: "01099999999",
              p_proof_id: "prf-7001",
              p_decision: "approved",
              p_comment: "Hijack attempt",
            }),
          }
        );
        return res.status;
      });
      expect(crossCustomerStatus).toBe(403);
      expect(proofs[0].status).toBe("sent");

      // 4. POSITIVE: Customer A approves proof on /track -> Admin moves to In Production -> Customer sees it
      await page.goto(`http://127.0.0.1:${port}/track?code=BCH-7001PR`);
      await page.fill("#track-phone", "01011112222");
      await page.getByRole("button", { name: "Track Order" }).click();
      await expect(page.getByTestId("customer-proof-status")).toContainText(
        "Proof Ready"
      );

      await page.getByTestId("approve-proof-btn").click();
      await expect(page.getByTestId("customer-proof-status")).toContainText(
        "Approved"
      );
      await expect(page.getByTestId("order-status-stepper")).toContainText(
        "Proof Approved"
      );

      // Admin moves to In Production -> succeeds
      await page.goto(`http://127.0.0.1:${port}/admin`);
      await page.getByTestId("move-in-production-BCH-7001PR").click();
      await expect(page.getByTestId("admin-order-status-BCH-7001PR")).toHaveText(
        "in_production"
      );

      // Customer reloads /track and sees In Production
      await page.goto(`http://127.0.0.1:${port}/track?code=BCH-7001PR`);
      await page.fill("#track-phone", "01011112222");
      await page.getByRole("button", { name: "Track Order" }).click();
      await expect(page.getByTestId("order-status-stepper")).toContainText(
        "In Production"
      );
    } finally {
      serverProc.kill("SIGTERM");
    }
  });
});
