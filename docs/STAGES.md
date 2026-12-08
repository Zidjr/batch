# Batch — 10-Stage Build Plan

Run one prompt per mission from `batch-workflow-prompt-pack.md`, in order, with a human checkpoint before starting the next stage.

- **Stage 0 — Project brief + context files:** Create `AGENTS.md`, `docs/BATCH-BRIEF.md`, `.agents/rules/supabase.md`, `.agents/rules/verification.md`, and `docs/STAGES.md` as standing ground truth.
- **Stage 1 — Foundation + deploy:** Scaffold Next.js App Router + Tailwind Batch tokens + anon Supabase client, set up Playwright/lint/secret hygiene, and deploy early to verify the live URL.
- **Stage 2 — Data model + RLS:** Create all Supabase tables, private storage buckets (`design-proofs`, `payment-receipts`), strict RLS on every table, and an idempotent 5-product starter seed script.
- **Stage 3 — Storefront:** Build the read-only bilingual EN/AR (RTL) customer storefront (home, shop, product page, size guide, empty gallery, FAQ, contact) in the Flying Papers style.
- **Stage 4 — Auth + roles:** Implement email/password admin auth and customer order-code+phone tracking enforced via both RLS and server-side checks, verified on the deployed URL.
- **Stage 5 — Bespoke order flow:** Enable group bespoke ordering with design upload, order-code size collection, server-computed tiered pricing, and order tracking persisted in Supabase.
- **Stage 6 — InstaPay + receipt + pipeline:** Implement InstaPay-only checkout with private receipt upload (`awaiting_verification`) and server-side admin-only payment confirmation.
- **Stage 7 — Proof gate:** Enforce the bespoke approval gate in both database and server code so no order enters `in_production` before customer proof approval, proved both ways.
- **Stage 8 — Admin panel:** Build the login-gated owner control room for products, tiered/discount pricing, order pipeline + CSV export, proofs, messages inbox, bilingual content, and settings.
- **Stage 9 — Security review + launch:** Run the full RLS, negative-test, private-storage, and secret audits, complete the end-to-end Playwright suite, record evidence in `docs/LAUNCH.md`, and launch.
