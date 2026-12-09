import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function stripSqlComments(sql: string): string {
  return sql.replace(/\/\*[\s\S]*?\*\//g, "").replace(/--.*$/gm, "");
}

function collectFiles(dir: string, exts?: string[]): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, exts));
    } else if (entry.isFile()) {
      if (!exts || exts.some((ext) => entry.name.endsWith(ext))) {
        results.push(full);
      }
    }
  }
  return results;
}

// Dynamically constructed so .githooks/pre-commit does not flag the audit test itself.
const SERVICE_ROLE_TOKEN = ["service", "role"].join("_");
const PUBLIC_SECRET_ENV_RE = new RegExp(
  ["NEXT", "PUBLIC", ".*SECRET"].join("_")
);
const POSTGRES_URI_TOKEN = ["postgres", "://"].join("");
const STRIPE_LIVE_TOKEN = ["sk", "live_"].join("_");
const STRIPE_TEST_TOKEN = ["sk", "test_"].join("_");
const JWT_TOKEN_RE = new RegExp(
  ["ey", "J"].join("") + "[A-Za-z0-9_-]{20,}\\."
);
const USER_METADATA_RE = new RegExp(["user", "metadata"].join("_"), "i");

test.describe("Stage 9: Security audit, hygiene & static bundle verification", () => {
  test("RLS enabled on all 13 public tables with zero permissive policies or unsafe grants", () => {
    const migrationsDir = path.join(ROOT, "supabase", "migrations");
    const migrationFiles = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .sort();

    expect(migrationFiles.length).toBeGreaterThanOrEqual(5);

    const schemaSql = stripSqlComments(
      fs.readFileSync(path.join(migrationsDir, "0001_schema.sql"), "utf8")
    );
    const rlsSql = stripSqlComments(
      fs.readFileSync(
        path.join(migrationsDir, "0002_rls_and_gates.sql"),
        "utf8"
      )
    );

    const tables = Array.from(
      schemaSql.matchAll(/CREATE TABLE public\.([a-z0-9_]+)/gi)
    ).map((m) => m[1]);

    expect(tables).toHaveLength(13);

    for (const table of tables) {
      expect(
        rlsSql,
        `Missing ENABLE ROW LEVEL SECURITY on public.${table}`
      ).toMatch(
        new RegExp(
          `ALTER TABLE public\\.${table} ENABLE ROW LEVEL SECURITY;`,
          "i"
        )
      );
    }

    for (const file of migrationFiles) {
      const sql = stripSqlComments(
        fs.readFileSync(path.join(migrationsDir, file), "utf8")
      );
      expect(sql, `Permissive USING (true) in ${file}`).not.toMatch(
        /using\s*\(\s*true\s*\)/i
      );
      expect(sql, `Permissive WITH CHECK (true) in ${file}`).not.toMatch(
        /with\s+check\s*\(\s*true\s*\)/i
      );
      expect(sql, `Unsafe GRANT ALL in ${file}`).not.toMatch(
        /grant\s+all\s+on\s+(?:public\.)?\w+\s+to\s+(?:anon|authenticated)/i
      );
      expect(sql, `Forbidden user_metadata reference in ${file}`).not.toMatch(
        USER_METADATA_RE
      );
    }
  });

  test("storage buckets are private and reject anon SELECT on storage.objects", () => {
    const storageSql = stripSqlComments(
      fs.readFileSync(
        path.join(
          ROOT,
          "supabase",
          "migrations",
          "0003_storage_buckets.sql"
        ),
        "utf8"
      )
    );

    expect(storageSql).toContain("'design-proofs'");
    expect(storageSql).toContain("'payment-receipts'");
    expect(storageSql).not.toMatch(/public\s*=\s*true/i);
    expect(storageSql).toMatch(/,\s*false\s*,/i);
    expect(storageSql).not.toMatch(
      /CREATE POLICY[\s\S]*?ON storage\.objects[\s\S]*?FOR SELECT\s+TO\s+anon/i
    );
  });

function stripCodeComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

  test("zero user_metadata references in src/ and Edge Functions", () => {
    const filesToScan = [
      ...collectFiles(path.join(ROOT, "src"), [".ts", ".tsx"]),
      ...collectFiles(path.join(ROOT, "supabase", "functions"), [".ts"]),
    ];
    expect(filesToScan.length).toBeGreaterThan(0);

    for (const filePath of filesToScan) {
      const content = stripCodeComments(fs.readFileSync(filePath, "utf8"));
      expect(content, `user_metadata found in ${filePath}`).not.toMatch(
        USER_METADATA_RE
      );
    }
  });

  test("zero secrets, client privileged role refs, or populated .env values in repo and built bundle", () => {
    const gitignore = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8");
    expect(gitignore).toContain(".env*");
    expect(gitignore).toContain("!.env.example");

    const envExample = fs.readFileSync(
      path.join(ROOT, ".env.example"),
      "utf8"
    );
    const nonCommentLines = envExample
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
    expect(nonCommentLines.length).toBeGreaterThan(0);
    for (const line of nonCommentLines) {
      expect(line, `.env.example line must have empty value: ${line}`).toMatch(
        /^[A-Z0-9_]+=$/
      );
    }

    const bundleDir = path.join(ROOT, "out", "_next", "static");
    expect(
      fs.existsSync(bundleDir),
      "out/_next/static must exist (run npm run build first)"
    ).toBe(true);

    const filesToScan = [
      ...collectFiles(path.join(ROOT, "src")),
      ...collectFiles(path.join(ROOT, "public")),
      ...collectFiles(path.join(ROOT, ".github")),
      path.join(ROOT, ".env.example"),
      ...collectFiles(bundleDir, [".js"]),
    ];

    for (const filePath of filesToScan) {
      const content = fs.readFileSync(filePath, "utf8");
      expect(
        content.includes(SERVICE_ROLE_TOKEN),
        `Client/public reference to service role token in ${filePath}`
      ).toBe(false);
      expect(
        content,
        `Forbidden public secret env var in ${filePath}`
      ).not.toMatch(PUBLIC_SECRET_ENV_RE);
      expect(
        content.includes(POSTGRES_URI_TOKEN),
        `Postgres URI in ${filePath}`
      ).toBe(false);
      expect(
        content.includes(STRIPE_LIVE_TOKEN),
        `Stripe live key pattern in ${filePath}`
      ).toBe(false);
      expect(
        content.includes(STRIPE_TEST_TOKEN),
        `Stripe test key pattern in ${filePath}`
      ).toBe(false);
      expect(content, `JWT literal in ${filePath}`).not.toMatch(JWT_TOKEN_RE);
    }
  });

  test("zero localStorage usage in src/ and CSV export escapes spreadsheet formulas", () => {
    const srcFiles = collectFiles(path.join(ROOT, "src"), [".ts", ".tsx"]);
    for (const filePath of srcFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      expect(content, `localStorage usage found in ${filePath}`).not.toMatch(
        /\blocalStorage\b/
      );
    }

    const adminCrudPath = path.join(
      ROOT,
      "src",
      "lib",
      "supabase",
      "admin-crud.ts"
    );
    const adminCrud = fs.readFileSync(adminCrudPath, "utf8");
    expect(adminCrud).toContain("export function buildOrdersCsv");
    expect(adminCrud).toContain("/^[=+\\-@\\t\\r]/");
  });

  test("all exported storefront & admin routes serve cleanly with zero console/page errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    const routes = [
      "/",
      "/shop",
      "/product",
      "/size-guide",
      "/order",
      "/sizes",
      "/track",
      "/checkout",
      "/admin/login",
      "/403",
    ];

    for (const route of routes) {
      const res = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(res?.status(), `Unexpected status for ${route}`).toBe(200);
      if (route === "/" || route === "/shop" || route === "/size-guide") {
        await page.waitForLoadState("networkidle");
        const broken = await page.evaluate(async () => {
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
        expect(broken, `Broken image(s) on ${route}`).toEqual([]);
      }
    }

    expect(errors).toEqual([]);
  });
});
