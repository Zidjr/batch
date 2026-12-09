# Batch — Live Database Verification Status

**Current status:** **Stage 2 LIVE VERIFIED** on Supabase project `batch` (`vfpdtonhmkewrwcqycdy`, `eu-central-1`): migrations `0001_schema.sql`–`0005_nullable_tbd_pricing.sql` applied cleanly, all 13 `public.*` tables enforce RLS (`0` tables with `rowsecurity = false`), both storage buckets (`design-proofs`, `payment-receipts`) are private (`public = false`), and the 5-product starter catalogue (no baby tees) is live and loading on `/shop`.

**Remaining owner-only activation items (require owner email + Supabase Dashboard / service-role key):**
- Deploy Edge Functions `supabase/functions/admin-guard/index.ts` and `supabase/functions/proof-signed-url/index.ts`.
- Create the owner's Auth account, add `http://localhost:3000/**` and `https://batch.abdullahzidan.me/**` to Auth Redirect URLs, and run `node --env-file=.env.local scripts/promote-admin.ts --email <owner-email>`.
- Re-run `NODE_USE_ENV_PROXY=1 node --env-file=.env.local scripts/verify-all-live.mjs` once admin + test customer credentials are configured to flip Stage 4/6/7/8 live probes from `PENDING` to `PASS`.

| Check | Status | Notes |
|---|---|---|
| Every `public.*` table has `ENABLE ROW LEVEL SECURITY` (`0` rows with `rowsecurity = false`) | Static: **PASS** / Live: **PASS** | Verified via Postgres pooler (`RLS_ENABLED_TABLE_COUNT: 13`, `RLS_DISABLED_TABLES: []`) |
| Logged-out publishable-key `orders` probe returns blocked/empty | Static: **PASS** / Live: **PASS** | `verify-stage2-live.mjs`: `anon orders probe blocked/empty: { rows: 0, errorCode: '42501' }` |
| Logged-out publishable-key direct `INSERT` on `products` / `orders` rejected | Static: **PASS** / Live: **PASS** | Both rejected live with Postgres error `42501 permission denied` |
| Both storage buckets private (`public = false`) & anon URL denied | Static: **PASS** / Live: **PASS** | DB `public: false`; direct URLs to `design-proofs` & `payment-receipts` denied (`400`) |
| Seed inserts exact 5 starter products (`550/550/600` + 2 FW25 hoodie sets `null` TBC, zero baby tees) | Static: **PASS** / Live: **PASS** | Live `public.products` count = `5` (`verify-stage2-live.mjs` + live SQL) |
| `/shop` & `/product` load 5 real-photo products live from Supabase | Intercepted: **PASS** / Live: **PASS** | Live `/shop` fetches `vfpdtonhmkewrwcqycdy.supabase.co/rest/v1/products` |
| Second test user cannot read first customer's order | Static: **PASS** / Live: **PENDING** | Supply two test accounts + run `scripts/verify-stage2-live.mjs` |
| Stage 4 Admin login, `/admin` gate, `/403`, and non-admin RPC 403 on deployed URL | Intercepted: **PASS** / Live: **PENDING** | Deploy `admin-guard` + run `promote-admin.ts` + run `scripts/verify-stage4-live.mjs` |
| Stage 5 Order + size entries persist across reload & dev-server restart in Supabase | Intercepted: **PASS** / Live: **PENDING** | Test live order creation & size collection |
| Stage 6 Receipt upload -> `awaiting_verification`, non-admin paid 403, admin confirms `paid` | Intercepted: **PASS** / Live: **PENDING** | Run `scripts/verify-stage6-live.mjs` with admin session |
| Stage 7 Proof approval gate (UI negative, API negative, cross-customer negative, positive) | Intercepted: **PASS** / Live: **PENDING** | Run `scripts/verify-stage7-live.mjs` |
| Stage 8 Admin CRUD (products, pricing, discounts, messages, bilingual content, settings) & 403 probes | Intercepted: **PASS** / Live: **PENDING** | Test live `/admin` CRUD once admin account is promoted |
