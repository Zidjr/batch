# Batch — Live Database Verification Status

**Current status:** **PENDING (awaiting owner Supabase project URL + `anon` key and applying `supabase/migrations/0001_schema.sql`, `0002_rls_and_gates.sql`, `0003_storage_buckets.sql`).**

Static verification of all SQL migrations, RLS policies, private bucket flags, trigger gates, and seed constraints passes locally in `tests/stage2-rls-static.spec.ts`, and Stage 3 UI dynamic-fetch tests pass against Playwright-intercepted Supabase REST responses in `tests/stage3-storefront.spec.ts`.

## Pending Live Checks (run as soon as real Supabase credentials are added)

1. Push/apply migrations `0001_schema.sql`, `0002_rls_and_gates.sql`, and `0003_storage_buckets.sql` to the owner's Supabase project.
2. Run the idempotent 5-product starter seed:
   ```bash
   node --env-file=.env.local scripts/seed-catalogue.ts
   ```
3. Run the live security & isolation probes:
   ```bash
   node --env-file=.env.local scripts/verify-stage2-live.mjs
   ```
4. Verify in Supabase SQL Editor:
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
| Stage 3 `/shop` renders all 5 products from live DB & reflects DB price edit | Intercepted: PASS / Live: **PENDING** | Edit a price in Supabase Table Editor and refresh `/shop` |
