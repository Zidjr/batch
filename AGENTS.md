# Batch — Agent Instructions

Bilingual (Arabic + English, RTL) bespoke senior-merch hoodie/T-shirt store in Cairo (rebranding from YCM / @ycm.eg).

## Stack & Commands
- Stack (fixed): Next.js App Router + TypeScript + Tailwind CSS, Supabase (Postgres + Auth + Storage + RLS), npm.
- Commands: `npm run dev`, `npm run build`, `npm test`, `npm run lint`.

## Context Files
- Brief & tokens: `docs/BATCH-BRIEF.md` (source copy: `batch-build-brief.md`)
- Brand identity, logo rules & Flow prompts: `docs/BRAND-IDENTITY.md` (vectors in `assets/brand/` & `public/brand/`)
- Stages & prompt pack: `docs/STAGES.md`, `batch-workflow-prompt-pack.md`
- Rules: `.agents/rules/supabase.md`, `.agents/rules/verification.md`

## NON-NEGOTIABLES
- No mock/seed/placeholder products, prices, orders or users in production code paths.
- No localStorage / in-memory store as source of truth for orders, cart, admin or approvals.
- No fake admin: no browser `isAdmin` flag, no UI-only hiding. Admin = server-checked role.
- No hardcoded secrets; no `NEXT_PUBLIC_` prefix on any secret; no service-role key in client code.
- Never weaken RLS/auth to make a test pass. Fix the policy or the query instead.
- No new dependencies, schema changes or renames without naming them in the plan first.
- Payments: InstaPay ONLY (no COD, Vodafone Cash, or card). Receipt upload is evidence, NOT proof of payment — an order is never marked paid from client code or from the upload alone.
- Approval gate: bespoke work. No order may enter production or delivery before the customer approves the design proof. Enforced server-side (DB + server code), not just in the UI.
