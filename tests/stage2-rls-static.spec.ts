import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readMigration(filename: string): string {
  const raw = fs.readFileSync(
    path.join(ROOT, "supabase", "migrations", filename),
    "utf8"
  );
  return raw.replace(/--.*$/gm, "");
}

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

test.describe("Stage 2: Data model, RLS, private storage & seed integrity", () => {
  test("every public table has RLS enabled with zero permissive placeholder policies", () => {
    const schemaSql = readMigration("0001_schema.sql");
    const rlsSql = readMigration("0002_rls_and_gates.sql");

    const tableMatches = Array.from(
      schemaSql.matchAll(/CREATE TABLE public\.([a-z0-9_]+)/gi)
    ).map((m) => m[1]);

    expect(tableMatches.length).toBe(13);

    for (const table of tableMatches) {
      expect(
        rlsSql,
        `Missing ENABLE ROW LEVEL SECURITY for public.${table}`
      ).toMatch(
        new RegExp(
          `ALTER TABLE public\\.${table} ENABLE ROW LEVEL SECURITY;`,
          "i"
        )
      );
    }

    expect(rlsSql).not.toMatch(/using\s*\(\s*true\s*\)/i);
    expect(rlsSql).not.toMatch(/with\s+check\s*\(\s*true\s*\)/i);
    expect(rlsSql).not.toMatch(/grant\s+all\s+on\s+(?:public\.)?\w+\s+to\s+(?:anon|authenticated)/i);
    expect(rlsSql).not.toMatch(/user_metadata/i);
    expect(rlsSql).toContain("app_metadata");
  });

  test("database enforces proof approval gate and InstaPay-only payment gate", () => {
    const schemaSql = readMigration("0001_schema.sql");
    const rlsSql = readMigration("0002_rls_and_gates.sql");

    expect(schemaSql).toContain("payment_method = 'instapay'");
    expect(rlsSql).toContain("enforce_proof_approval_gate");
    expect(rlsSql).toContain("enforce_payment_verification_gate");
    expect(rlsSql).toContain("attach_payment_receipt");
    expect(rlsSql).toContain("submit_proof_decision");
    expect(rlsSql).toContain("admin_confirm_payment");
    expect(rlsSql).toContain("admin_transition_order_status");
    expect(rlsSql).toContain("compute_order_totals");
  });

  test("both storage buckets are private (public = false) with zero public buckets", () => {
    const storageSql = readMigration("0003_storage_buckets.sql");

    expect(storageSql).toContain("'design-proofs'");
    expect(storageSql).toContain("'payment-receipts'");
    expect(storageSql).not.toMatch(/public\s*=\s*true/i);
    expect(storageSql).not.toMatch(/using\s*\(\s*true\s*\)/i);
    expect(storageSql).not.toMatch(/with\s+check\s*\(\s*true\s*\)/i);
  });

  test("seed script contains only the 5 brief starter products and is never imported by src/", () => {
    const seedSrc = fs.readFileSync(
      path.join(ROOT, "scripts", "seed-catalogue.ts"),
      "utf8"
    );

    const expectedSlugs = [
      "brown-white-ringer-t-shirt",
      "white-olive-ringer-t-shirt",
      "blue-striped-shirt",
      "fw25-hoodie-set-brown",
      "fw25-hoodie-set-black",
    ];
    for (const slug of expectedSlugs) {
      expect(seedSrc).toContain(slug);
    }

    expect(seedSrc).not.toContain("black-baby-tee");
    expect(seedSrc).not.toContain("white-baby-tee");

    const slugCount = (seedSrc.match(/slug:\s*"/g) ?? []).length;
    expect(slugCount).toBe(5);
    expect(seedSrc).toContain("base_price_egp: 550");
    expect(seedSrc).toContain("base_price_egp: 600");
    expect(seedSrc).toContain("base_price_egp: null");
    expect(seedSrc).toContain("ignoreDuplicates: true");

    const tbdSql = readMigration("0005_nullable_tbd_pricing.sql");
    expect(tbdSql).not.toMatch(/using\s*\(\s*true\s*\)/i);
    expect(tbdSql).not.toMatch(/with\s+check\s*\(\s*true\s*\)/i);
    expect(tbdSql).not.toMatch(/grant\s+all\s+on\s+(?:public\.)?\w+\s+to\s+(?:anon|authenticated)/i);
    expect(tbdSql).not.toMatch(/user_metadata/i);

    const forbiddenClientRole = new RegExp(["service", "role"].join("_"), "i");
    const forbiddenPublicSecret = new RegExp(
      ["NEXT", "PUBLIC", ".*SECRET"].join("_")
    );
    const srcFiles = collectFiles(path.join(ROOT, "src"));
    for (const filePath of srcFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      expect(content).not.toContain("seed-catalogue");
      expect(content).not.toMatch(forbiddenClientRole);
      expect(content).not.toMatch(forbiddenPublicSecret);
    }
  });
});
