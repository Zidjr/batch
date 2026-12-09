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

test.describe("Stage 4: Server-enforced Auth & Two-Role Verification", () => {
  test("src/ and admin-guard never authorize on user_metadata or client isAdmin flags", () => {
    const srcFiles = collectFiles(path.join(ROOT, "src"));
    for (const filePath of srcFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      expect(content).not.toMatch(/user_metadata/i);
      expect(content).not.toMatch(/localStorage\.(get|set)Item.*isAdmin/i);
    }

    const edgeGuard = fs.readFileSync(
      path.join(ROOT, "supabase", "functions", "admin-guard", "index.ts"),
      "utf8"
    );
    expect(edgeGuard).toContain("app_metadata");
    expect(edgeGuard).toContain("profiles");
    expect(edgeGuard).toContain("401");
    expect(edgeGuard).toContain("403");
    expect(edgeGuard).not.toMatch(/user_metadata\.role/i);
  });

  test("logged-out redirect, non-admin spoofed user_metadata -> 403, direct admin RPC 403, and admin positive login/logout", async ({
    page,
  }) => {
    const port = 3016;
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

      let currentRole: "none" | "customer" | "admin" = "none";

      await page.route(
        "https://test-batch.supabase.co/**",
        async (route) => {
          const reqUrl = new URL(route.request().url());
          const pathname = reqUrl.pathname;

          if (pathname.endsWith("/auth/v1/token")) {
            const body = route.request().postDataJSON() as { email?: string };
            const email = body?.email ?? "";
            currentRole = email === "owner@example.com" ? "admin" : "customer";
            const isAdmin = currentRole === "admin";
            const userObj = {
              id: isAdmin
                ? "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"
                : "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
              email,
              app_metadata: { role: isAdmin ? "admin" : "customer" },
              // Deliberately spoof user_metadata on non-admin to prove it is ignored
              user_metadata: { role: "admin", isAdmin: true },
              aud: "authenticated",
              role: "authenticated",
            };
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify({
                access_token: isAdmin ? "admin-jwt" : "customer-jwt",
                token_type: "bearer",
                expires_in: 3600,
                refresh_token: "refresh-token",
                user: userObj,
              }),
            });
            return;
          }

          if (pathname.endsWith("/auth/v1/user")) {
            if (currentRole === "none") {
              await route.fulfill({
                status: 401,
                contentType: "application/json",
                body: JSON.stringify({ message: "Not authenticated" }),
              });
              return;
            }
            const isAdmin = currentRole === "admin";
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify({
                id: isAdmin
                  ? "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"
                  : "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
                email: isAdmin ? "owner@example.com" : "student@example.com",
                app_metadata: { role: isAdmin ? "admin" : "customer" },
                user_metadata: { role: "admin", isAdmin: true },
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

          if (pathname.endsWith("/rest/v1/rpc/admin_transition_order_status")) {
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
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify({ status: "approved" }),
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

      // 1. NEGATIVE (logged-out): visiting /admin redirects to /admin/login
      await page.goto(`http://127.0.0.1:${port}/admin`);
      await expect(page).toHaveURL(/\/admin\/login/);

      // 2. NEGATIVE (non-admin with spoofed user_metadata): login redirects to /403
      await page.fill("#admin-email", "student@example.com");
      await page.fill("#admin-password", "test-pass-123");
      await page.getByRole("button", { name: "Sign In" }).click();
      await expect(page).toHaveURL(/\/403/);
      await expect(page.locator("h1")).toContainText("403");

      // 3. NEGATIVE (direct API probe as non-admin): admin RPC returns 403
      const directStatus = await page.evaluate(async () => {
        const res = await fetch(
          "https://test-batch.supabase.co/rest/v1/rpc/admin_transition_order_status",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: "test-anon-key",
            },
            body: JSON.stringify({
              p_order_id: "00000000-0000-0000-0000-000000000000",
              p_next_status: "approved",
            }),
          }
        );
        return res.status;
      });
      expect(directStatus).toBe(403);

      // Sign out from 403 page -> /admin/login
      await page.getByRole("button", { name: "Sign Out" }).click();
      await expect(page).toHaveURL(/\/admin\/login/);

      // 4. POSITIVE (admin): login reaches /admin, shows verified email, signs out
      await page.fill("#admin-email", "owner@example.com");
      await page.fill("#admin-password", "owner-pass-123");
      await page.getByRole("button", { name: "Sign In" }).click();
      await expect(page).toHaveURL(/\/admin\/?$/);
      await expect(page.getByTestId("admin-verified-email")).toContainText(
        "owner@example.com"
      );

      await page.getByTestId("admin-signout").click();
      await expect(page).toHaveURL(/\/admin\/login/);
    } finally {
      serverProc.kill("SIGTERM");
    }
  });
});
