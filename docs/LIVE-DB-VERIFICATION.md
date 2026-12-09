# Batch — Live Database Verification Status

**Current status:** **PENDING (awaiting owner Supabase project URL + `anon` key and applying `supabase/migrations/0001_schema.sql`, `0002_rls_and_gates.sql`, `0003_storage_buckets.sql`, plus `supabase/functions/admin-guard`).**

Static & intercepted Playwright checks pass locally across `tests/stage2-rls-static.spec.ts`, `tests/stage3-storefront.spec.ts`, `tests/stage4-auth.spec.ts`, and `tests/stage5-orders.spec.ts`.

## Pending Live Checks (run as soon as real Supabase credentials are added)

1. Push/apply migrations `0001_schema.sql`, `0002_rls_and_gates.sql`, and `0003_storage_buckets.sql` to the owner's Supabase project, and deploy `supabase/functions/admin-guard`.
2. Add `http://localhost:3000/**` and `https://batch.abdullahzidan.me/**` to Supabase Auth Redirect URLs.
3. Run the idempotent 5-product starter seed:
   ```bash
   node --env-file=.env.local scripts/seed-catalogue.ts
   ```
4. Promote the owner's Auth user to admin:
   ```bash
   node --env-file=.env.local scripts/promote-admin.ts --email <owner-email>
   ```
5. Run the live security & two-role probes:
   ```bash
   node --env-file=.env.local scripts/verify-stage2-live.mjs
   node --env-file=.env.local scripts/verify-stage4-live.mjs
   ```
6. Verify in Supabase SQL Editor:
   ```sql
   SELECT tablename, rowsecurity
   FROM pg_tables
   WHERE schemaname = 'public' AND rowsecurity = false;
   -- Expected: 0 rows
   ```

| Check | Status | Notes |
|---|---|---|
| Every `public.*` table has `ENABLE ROW LEVEL SECURITY` | Static: PASS / Live: **PENDING** | Verified in `0002_rls_and_gates.sql` |
| Logged-out `anon` `orders` probe returns `[]` or 401/403 | Static: PASS / Live: **PENDING** | Run `scripts/verify-stage2-live.mjs` |
| Second test user cannot read first customer's order | Static: PASS / Live: **PENDING** | Run `scripts/verify-stage2-live.mjs` |
| Both storage buckets private (`public = false`) & anon URL denied | Static: PASS / Live: **PENDING** | Verified in `0003_storage_buckets.sql` |
| Seed inserts exactly 5 starter products (`550/550/600/350/350`) | Static: PASS / Live: **PENDING** | Run `scripts/seed-catalogue.ts` |
| Stage 3 `/shop` renders 5 products & reflects DB price edit | Intercepted: PASS / Live: **PENDING** | Edit price in Supabase Table Editor and refresh `/shop` |
| Stage 4 Admin login, `/admin` gate, `/403`, and non-admin RPC 403 on deployed URL | Intercepted: PASS / Live: **PENDING** | Run `scripts/verify-stage4-live.mjs` + test login/logout on `https://batch.abdullahzidan.me/admin` |
| Stage 5 Order + size entries persist across reload & dev-server restart in Supabase | Intercepted: PASS / Live: **PENDING** | Place live order, inspect Supabase Table Editor, restart server, reload `/sizes` & `/track` |
| Stage 6 Receipt upload -> `awaiting_verification`, non-admin paid 403, admin confirms `paid` | Intercepted: PASS / Live: **PENDING** | Run `scripts/verify-stage6-live.mjs` + test receipt upload & admin confirm live |
| Stage 7 Proof approval gate (UI negative, API negative, cross-customer negative, positive) | Intercepted: PASS / Live: **PENDING** | Run `scripts/verify-stage7-live.mjs` + test live DB trigger `trg_enforce_proof_approval_gate` |
| Stage 8 Admin CRUD (products, pricing, discounts, messages, bilingual content, settings) & 403 probes | Intercepted: PASS / Live: **PENDING** | Test live CRUD in `/admin` and verify non-admin mutations return 403 |
