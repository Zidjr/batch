# Batch — Agent Instructions

Bilingual (Arabic + English, RTL) bespoke senior-merch hoodie/T-shirt store in Cairo (rebranding from YCM / @ycm.eg).

## Stack & Commands
- Stack (fixed): Next.js App Router + TypeScript + Tailwind CSS, Supabase (Postgres + Auth + Storage + RLS), npm.
- Commands: `npm run dev`, `npm run build`, `npm test`, `npm run lint`.

## Context Files
- Brief & tokens: `docs/BATCH-BRIEF.md` (source copy: `batch-build-brief.md`)
- Brand identity, logo rules & Flow prompts: `docs/BRAND-IDENTITY.md` (vectors in `assets/brand/` & `public/brand/`)
- Stages & prompt pack: `docs/STAGES.md`, `batch-workflow-prompt-pack.md`
- Rules: `.agents/rules/supabase.md`, `.agents/rules/verification.md`, `.agents/rules/agent-os-standards.md`

## Agent OS Standards (follow on EVERY task)
This project uses Builder Methods Agent OS v3. Project standards live in `agent-os/standards/` (index: `agent-os/standards/index.yml`).
- **Before planning or coding, read `agent-os/standards/index.yml`, then read every standard whose description matches the task** (always read `global/*` and `business/*`; read `frontend/*`, `database/*`, `testing/*`, `deployment/*` when touching those areas).
- Standards are binding like NON-NEGOTIABLES below. If a task conflicts with a standard, stop and ask instead of overriding it.
- Agent OS commands (`.claude/commands/agent-os/`): `discover-standards`, `index-standards`, `inject-standards`, `shape-spec`, `plan-product`. After adding/changing a standard, update `index.yml` in the same commit.

## NON-NEGOTIABLES
- No mock/seed/placeholder products, prices, orders or users in production code paths.
- No localStorage / in-memory store as source of truth for orders, cart, admin or approvals.
- No fake admin: no browser `isAdmin` flag, no UI-only hiding. Admin = server-checked role.
- No hardcoded secrets; no `NEXT_PUBLIC_` prefix on any secret; no service-role key in client code.
- Never weaken RLS/auth to make a test pass. Fix the policy or the query instead.
- No new dependencies, schema changes or renames without naming them in the plan first.
- Payments: InstaPay ONLY (no COD, Vodafone Cash, or card). Receipt upload is evidence, NOT proof of payment — an order is never marked paid from client code or from the upload alone.
- Approval gate: bespoke work. No order may enter production or delivery before the customer approves the design proof. Enforced server-side (DB + server code), not just in the UI.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
