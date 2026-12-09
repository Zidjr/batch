# Batch — Stage 9 Launch & Security Audit Report

**Release status:** **Code & Static Deployment READY / Live Database Probes PENDING**
*(Owner has not yet created the live Supabase project; placeholder URL `placeholder.supabase.co` remains active in build config until real `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are supplied. No real secrets or Supabase accounts were created.)*

## 1. Security & Launch Audit Matrix (8 Scope Areas)

| Scope Area | Verification Method | Local / Static Status | Live Supabase Status | Notes & Evidence |
|---|---|---|---|---|
| 1. RLS & Grants Audit | `tests/stage2-rls-static.spec.ts`, `tests/stage9-security-audit.spec.ts` | **PASS** | **PENDING** | All 13 `public.*` tables in `0001_schema.sql` enable RLS in `0002_rls_and_gates.sql`; zero `using (true)` / `with check (true)` / `grant all` / `user_metadata` across `0001`–`0005`. |
| 2. Two-Role Negative Tests | `tests/stage4-auth.spec.ts`, `tests/stage6-instapay.spec.ts`, `tests/stage7-proof-gate.spec.ts`, `tests/stage8-admin-panel.spec.ts` | **PASS** (Playwright intercepted) | **PENDING** | Non-admin `/admin` & admin RPC return 403; non-admin mark-paid returns 403; UI & API proof-approval gate refuses `in_production` before customer approval; cross-customer proof approval blocked. |
| 3. Private Storage Buckets | `0003_storage_buckets.sql`, `tests/stage9-security-audit.spec.ts`, `supabase/functions/proof-signed-url/index.ts` | **PASS** | **PENDING** | `design-proofs` & `payment-receipts` created with `public = false`; zero `public = true` buckets; zero `anon` `SELECT` policies on `storage.objects`. |
| 4. Secrets, Env & Client State | `.githooks/pre-commit`, `grep`, `git ls-files`, `tests/stage9-security-audit.spec.ts` | **PASS** | N/A | `.env.example` defines keys only (empty values); `git ls-files \| grep -E '(^\|/)\.env'` returns `.env.example` only; secret scan across `src/`, `public/`, `.github/`, `.env.example`, `out/_next/static/` returns `NO_SECRETS_FOUND`; zero `localStorage` in `src/`. |
| 5. Starter Catalogue & Size Guide | `tests/stage2-rls-static.spec.ts`, `tests/stage3-storefront.spec.ts` | **PASS** | **PENDING** | `scripts/seed-catalogue.ts` contains only the 7 starter items (`550/550/600/350/350` + 2 FW25 hoodie sets with `null` Price TBC) and is never imported by `src/`; Zip-ups, Ringer Tee, Baby Tee, Sweatpants, and Delivery/Return policy display exact confirmed owner numbers; FW25 Hoodie Set measurements remain `"To be confirmed by owner"`; swap-ready images populate every product, gallery, delivery, and size-guide slot (`assets/images/` -> `public/images/`). |
| 6. CSV Export & Backup Position | `src/lib/supabase/admin-crud.ts`, `tests/stage8-admin-panel.spec.ts`, `tests/stage9-security-audit.spec.ts` | **PASS** | **PENDING** | `buildOrdersCsv` escapes spreadsheet formula prefixes (`/^[=+\-@\t\r]/`) and quotes special CSV characters. Automated Postgres backups / PITR must be confirmed on the owner's Supabase project at go-live. |
| 7. Full Build, Lint & Playwright Suite | `npm run build && npm run lint && npm test` | **PASS** (`23 passed`) | **PENDING** | Static export builds `13/13` routes cleanly; ESLint passes with 0 errors; Playwright suite passes all 23 specs sequentially (`17.9s`). |
| 8. Deployed Production URL | GitHub Pages workflow + live `curl` + headless browser check on `https://batch.abdullahzidan.me` | **PASS** | **PENDING** | Static bundle deployed to `https://batch.abdullahzidan.me`; live public routes, EN/AR RTL toggle, `/icon.svg`, and logged-out `/admin` redirect verified post-push. |

---

## 2. Observed Verification Command Outputs

### Build, Lint & Full Playwright Suite (`npm run build && npm run lint && npm test`)
- Next.js `16.5.1 (Turbopack)`: compiled cleanly, TypeScript finished cleanly, `13/13` static routes generated (`/`, `/_not-found`, `/403`, `/admin`, `/admin/login`, `/checkout`, `/order`, `/product`, `/shop`, `/size-guide`, `/sizes`, `/track`).
- `eslint .`: exited `0`.
- `playwright test`: `23 passed (17.9s)` across Stages 1–9 (`stage1-smoke`, `stage2-rls-static`, `stage3-storefront`, `stage4-auth`, `stage5-orders`, `stage6-instapay`, `stage7-proof-gate`, `stage8-admin-panel`, `stage9-security-audit`).

### Live Probe Runner (`node --env-file=.env.local scripts/verify-all-live.mjs`)
```text
=== Running scripts/verify-stage2-live.mjs ===
PENDING: Live Supabase credentials not configured yet. Set real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to run live probes.

=== Running scripts/verify-stage4-live.mjs ===
PENDING: Live Supabase credentials not configured yet. Set real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to run Stage 4 live probes.

=== Running scripts/verify-stage6-live.mjs ===
PENDING: Live Supabase credentials not configured yet. Set real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to run Stage 6 live probes.

=== Running scripts/verify-stage7-live.mjs ===
PENDING: Live Supabase credentials not configured yet. Set real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to run Stage 7 live probes.

=== All live verification scripts completed with exit 0 ===
```

### Secret & Tracked Env Scan
- `git ls-files | grep -E '(^|/)\.env'` -> `.env.example`
- `grep -rnE 'service_role|NEXT_PUBLIC_.*SECRET|postgres://|sk_live_|sk_test_|eyJ[A-Za-z0-9_-]{20,}\.' src/ public/ .github/ .env.example out/_next/static/` -> `NO_SECRETS_FOUND`

---

## 3. Owner Go-Live Activation Checklist

Complete these steps in order once the owner creates the live Supabase project:

1. **Create Supabase Project & Collect Keys**
   - Obtain `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side in local `.env.local` for CLI admin scripts only — never prefix with `NEXT_PUBLIC_` and never commit `.env.local`).
   - Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to GitHub repository variables/secrets used by `.github/workflows/deploy-pages.yml` and trigger a rebuild/deploy.
2. **Apply All 5 Database & Storage Migrations (in order)**
   - `supabase/migrations/0001_schema.sql`
   - `supabase/migrations/0002_rls_and_gates.sql`
   - `supabase/migrations/0003_storage_buckets.sql`
   - `supabase/migrations/0004_proof_workflow_rpcs.sql`
   - `supabase/migrations/0005_nullable_tbd_pricing.sql`
3. **Deploy Both Edge Functions**
   - `supabase/functions/admin-guard/index.ts`
   - `supabase/functions/proof-signed-url/index.ts`
4. **Configure Supabase Auth & Backups**
   - Add `http://localhost:3000/**` and `https://batch.abdullahzidan.me/**` to Supabase Authentication Redirect URLs.
   - Verify automated Postgres backups / PITR in Supabase Project Settings.
5. **Seed Starter Catalogue & Promote Owner Admin**
   ```bash
   node --env-file=.env.local scripts/seed-catalogue.ts
   node --env-file=.env.local scripts/promote-admin.ts --email <owner-email>
   ```
6. **Run Live Two-Role & Gate Probes (turn PENDING -> PASS)**
   ```bash
   node --env-file=.env.local scripts/verify-all-live.mjs
   ```
   Also run in Supabase SQL Editor and confirm **0 rows**:
   ```sql
   SELECT tablename, rowsecurity
   FROM pg_tables
   WHERE schemaname = 'public' AND rowsecurity = false;
   ```
   Then record outputs in [LIVE-DB-VERIFICATION.md](./LIVE-DB-VERIFICATION.md) and test live order creation, receipt upload (`awaiting_verification` -> admin `paid`), and proof gate (`in_production` blocked until customer approval) on `https://batch.abdullahzidan.me`.
7. **Owner Content & Business Confirmations (`docs/BATCH-BRIEF.md` §11)**
   - Confirm exact "Batch" spelling/casing, domain/Instagram handle, and trademark status.
   - Confirm or edit the 7 starter prices in `/admin` (`Products`), set prices for the 2 FW25 Hoodie Sets once confirmed, swap Sara's final product/gallery/size-guide/delivery images into `assets/images/` (see `assets/images/README.md`), and configure quantity price tiers + deposit %.
   - Enter confirmed FW25 Hoodie Set cm measurements once finalized (Ringer Tee, Baby Tee, Sweatpants, Zip-Ups, and Delivery/Return policy are already confirmed).
   - Enter the real InstaPay number/QR image, WhatsApp number, production lead days, bilingual FAQ entries, and past-batches gallery items in `/admin`.
