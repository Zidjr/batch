# Batch — Agentic AI Workflow + Prompt Pack for the Antigravity Build

*Researched 8 Dec 2026. Every claim about a tool carries a source URL or is labelled **inference** / **unverified**. Nothing about Antigravity's features, models or prices is invented.*

Use with the companion file `batch-build-brief.md` (brand, products, prices, size guides, admin requirements). Run one prompt per mission, in order. Use **Orchestrator** for Stages 0–9; single Hydrogen only for trivial fixes.

---

## PART 1 — The best agentic AI workflow for this build

### 1.1 How Antigravity actually works

Antigravity is Google's agent-first development platform: you describe an outcome and an agent plans, edits files, runs the dev server in the terminal, opens a browser to click through the flow, and hands you verifiable evidence — [Google launch post](https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform), [Antigravity guide](https://www.ai-to-be-aware-of.com/cookbooks/antigravity). Announced 18 Nov 2025; Antigravity 2.0 (standalone desktop app + CLI + SDK + Managed Agents) launched at Google I/O 2026 (19 May 2026).

Stable concepts across versions (terminology like "Mission" / "Mission Control" / "Agent Manager" varies by version — do not assume a 2025 walkthrough's screen names match the app you open today):

- **Editor view** — VS Code-like IDE with an agent sidebar.
- **Agent Manager / Manager view** — dashboard to spawn, orchestrate and observe multiple agents across workspaces.
- **Planning mode vs Fast mode** — in Planning mode the agent produces an **Implementation Plan** and a **Task List** *before* touching code; in Fast mode it executes directly (fine only for trivial tasks). You can comment on the plan and task list before it codes — [walkthrough](https://atamel.dev/posts/2025/12-10_antigravity_provide_feedback/).
- **Artifacts — the trust mechanism.** The agent produces task lists, plans, code diffs, screenshots, browser recordings, and a **Walkthrough** summarising what changed and how it was tested. You verify the artifacts, not the raw tool-call logs.
- **The agent's tools:** Editor (file edits), Terminal (install deps, run dev server/tests), Browser (navigates the running app, clicks through flows — requires the Antigravity Chrome extension in the guides).

**Critical limit (inference):** a Walkthrough screenshot proves a happy path rendered once. It does **not** prove RLS, admin enforcement, payment, or a negative case (a blocked action) unless you explicitly put that negative case in the task list and verification instructions.

### 1.2 Model selection (official docs, checked 8 Dec 2026)

Source: [antigravity.google/docs/models](https://antigravity.google/docs/models/)

| Model | Free / Plus | Pro (paid, non-trial) | Ultra |
|---|---|---|---|
| Gemini 4 Neon | ❌ | ✅ | ✅ |
| Gemini 4 Carbon | ❌ | ✅ | ✅ |
| Gemini 4 Hydrogen | ✅ | ✅ | ✅ |
| Orchestrator | ❌ | ✅ | ✅ |
| Claude Sonnet 5.5 / Claude Opus 5.5 | ❌ | ✅ (non-trial only) | ✅ |

- **Orchestrator** pairs two models in one conversation: a larger planner plans and reviews; a faster executor searches, edits, builds and tests. Planner options: Gemini 4 Neon (default), Gemini 4 Carbon, Claude Opus 5.5. Executor options: Gemini 4 Hydrogen (default), Gemini 4 Neon, Claude Sonnet 5.5. The executor hands back to the planner when a verification step fails twice, an interface behaves differently than expected, or a design choice wasn't settled. It is **not** a router that sends your whole prompt to one model — both collaborate within the task.
- **Thinking levels:** Low / Medium (default) / High, plus `Extra` on Neon and Hydrogen. Neon context window: up to 512K tokens.
- **When to use what (official):** Orchestrator = default for feature work, bug fixes, refactoring, multi-file debugging. Single Neon/Carbon = work needing maximum reasoning depth (complex systems design, subtle race conditions). Single Hydrogen = fast everyday coding (package upgrades, boilerplate, unit tests, docs).
- **Cross-model verification:** using the same model to write and review its own code reinforces model-specific blind spots. Pair two distinct model families — one implements, one validates — for independent verification before the next stage — [Google Cloud blog on Claude 5.5 in Antigravity](https://cloud.google.com/blog/products/ai-machine-learning/claude-opus-55-and-claude-sonnet-55-available-in-antigravity).
- **Your setup check (inference):** Opus 5.5 + Gemini 4 Neon/Carbon/Hydrogen matches the Pro (paid, non-trial) / Ultra table — but if the Pro account is still on **trial**, Claude 5.5 may be greyed out. Verify in the model selector before starting.

**Other orchestration:** subagents (`.agents/agents/*.md`, nesting capped at 10), `/swarm` (preview, uses quota faster, parallel workers + verifier), `/boost` (hard bugs, paid plans), `/teamwork` (multi-day, multi-milestone, exclusive file ownership per worker), `/run-workflow` (repeatable staged checks — note: `parallel()` cancels **all** items if one fails). Practitioner rule of thumb (not a Google rule): "Same thing on repeat = workflows. Many files = swarm. One bug = boost. Many days = teamwork. Everything else = Orchestrator." — [practitioner's cheat sheet](https://medium.com/google-cloud/a-practitioners-cheat-sheet-to-multi-agent-workflows-in-google-antigravity-93520180bfea). **Unverified for your account:** whether `/swarm`, `/teamwork`, `/run-workflow` and Remote Agents are available on your plan — confirm in-app.

### 1.3 Context files — the highest-leverage setup

- **`AGENTS.md` (or `GEMINI.md`) at the project root is always loaded** by every agent on every task. Keep it short — every line costs context; longer rules get trimmed when over budget. Cumulative up the folder tree to the repo root; global instructions live in `~/.gemini/AGENTS.md`. — [AGENTS.md guide](https://learn.agenticoutputs.com/course-google-ai-tools/day-3-ide/agents-md-and-rules.html)
- **Rules** in `.agents/rules/*.md` (frontmatter `trigger`: `always_on`, `model_decision`, `glob`, `manual`; files over 24,000 bytes get cut short). Rules say what must hold; **skills** (`.agents/skills/<name>/SKILL.md`) say how to do one job step by step. — [same guide](https://learn.agenticoutputs.com/course-google-ai-tools/day-3-ide/agents-md-and-rules.html), [rules/skills guide](https://cwyz.com/news/antigravity-rules-skills-workspace-en)
- **Same principle in Claude Code / Cursor:** `CLAUDE.md` / `AGENTS.md` is read at the start of every session — keep it short and human-readable; bloated files get ignored. Cursor: keep `AGENTS.md` under ~50 lines as a rule of thumb, the rest in `.cursor/rules/`. Cursor creates checkpoints before significant changes — restore instead of patching a drifted run.

### 1.4 The workflow: staged missions, one vertical slice at a time

**No official Google doc prescribes a stage breakdown for a whole store (unverified)** — the structure below is **inference** from transferable Claude/Cursor principles, applied to Antigravity's Orchestrator + artifacts + subagents:

1. **One mission per vertical slice, in dependency order** — each with its own Implementation Plan + Task List + Walkthrough, and a **human checkpoint before the next starts**. Never start the next mission in the same long conversation if the previous one drifted — start fresh and point the agent at `AGENTS.md` + the plan file.
2. **Inside each mission:** Planning mode first → **approve the plan** → implement → agent runs build/tests/browser verification → Walkthrough → **fresh-context review** (new conversation, a review subagent, or a different model family as judge) before you accept.
3. **Why not one big mission:** the load-bearing constraint in all agentic coding is context. A whole store in one prompt fills the window with scaffolding, catalogue, auth, admin and checkout at once, and the agent starts "forgetting" earlier constraints (notably the proof gate and RLS). Anthropic states this explicitly for Claude Code: "Claude's context window fills up fast, and model performance degrades as it fills. Every best practice flows from this."
4. **Parallel agents only for independent work** (e.g. one writes Playwright tests while another reviews RLS). Parallel workers editing the same files will conflict.
5. **Revert + rerun beats rescuing a bad run.** If a mission goes wrong, restore the checkpoint/git commit and rerun with a better plan rather than ten follow-up patches. Cap agent changes at ~20 files per task — if it can't fit, the task needs breaking down first.
6. **Deploy early (Stage 1, not Stage 9)** and test login/logout/protected routes against the deployed URL. "Works in preview" is not verification.

### 1.5 Prompt-writing rules (transferable, from Claude Code / Cursor practice)

Every task prompt should contain, in order: (1) goal in one sentence (user-visible outcome); (2) scope — files it may touch and must NOT touch; (3) acceptance criteria as checkable bullets, each runnable (`npm run build` passes, a named Playwright test passes, a named URL returns a named status for a named role); (4) a "verify by running" instruction naming exact commands and browser flows — forbid "verify by reading the code" or "verify by screenshot alone" for security/business rules; (5) what to do on failure: stop, report the failing command + output, never silently weaken a check.

**The four-phase loop (Claude Code): Explore → Plan → Implement → Commit.** Enter plan mode, read files without editing, get a detailed plan, approve it, implement, run tests, commit. Skip planning only for trivial one-sentence changes. For larger features: have the agent interview you, write a spec to a file, and implement it in a **fresh session with clean context**.

**Give it a check it can run.** "Claude stops when the work *looks* done. Without a check it can run, 'looks done' is the only signal, and you become the verification loop." Write acceptance criteria into a Markdown file the agent re-reads after each attempt.

### 1.6 Verification loops — make the agent test its own work

- **The loop:** build → run → check result → iterate until the check passes. Antigravity's version: plan → edits → terminal (build/tests) → browser subagent (click-through) → Walkthrough with screenshots/recordings.
- **Test as admin AND as logged-out user AND as a second customer.** For every role, prove two opposite things: allowed actions **work**, forbidden actions are **blocked**. Hiding a "Delete" button in the UI is not security — the API behind the button must also return 403. One Playwright test can drive the browser *and* fire raw API requests through the same authenticated context. Start from a written permission matrix before writing test code.
- **Test every business rule both ways.** For the proof gate: (a) negative — before customer approval, admin tries to move the order to "In production" in the UI **and** via a direct Supabase/API call; expected: UI refuses **and** API/DB refuses (403 / row unchanged). A UI-only refusal is a fail. (b) positive — customer approves → admin moves it to "In production"; expected: status changes and is visible to the customer on refresh (persisted in Supabase, not browser state). (c) cross-customer negative — Customer B tries to approve Customer A's proof via direct API call; expected: blocked. (d) persistence — restart dev server, reload, re-read the order from Supabase. If the status reverts, it was localStorage — fail. Same both-ways pattern for discount codes, stock, receipt upload, deposits.
- **Human checks after each stage:** read the Walkthrough + watch the browser recording — does it show the **negative** case or only the happy path? Read the diff, not just the summary — look for `using (true)`, `service_role` in client code, `NEXT_PUBLIC_.*SECRET`, `localStorage` for orders/admin, hardcoded prices. Run two manual probes: logged-out, query `orders` with the anon key (should get `[]` or 401/403, never someone else's rows); log in as a second test customer and try to open the first customer's order URL. Confirm in the Supabase dashboard: RLS on every table, storage buckets private, the order row actually exists. Only then approve the next mission. If a stage's Walkthrough has no negative test, send it back — do not carry the gap forward.

### 1.7 Failure modes specific to AI-built stores — and how to catch them

| Failure | How to catch it | Catch it in |
|---|---|---|
| RLS off / `using (true)` | Logged-out + second-user API probe; `select tablename, rowsecurity from pg_tables where schemaname='public' and rowsecurity=false;` | Every stage; full audit in Stage 9 |
| Fake admin (UI-only) | Permission matrix, API-level 403 test | Stage 4, re-check Stage 8 |
| Auth only in preview | Deploy in Stage 1; test on deployed URL | Stages 1–2 |
| Public storage bucket | Check bucket = private; try direct file URL logged-out | Stage 6 |
| Orders in localStorage | Reload + restart + check Supabase Table Editor | Stage 5 |
| Payment marked paid without verification | Attempt checkout without a real transfer; status must stay "awaiting verification" | Stage 6 |
| Secret in bundle / git | `grep` built JS + repo for `service_role`, `NEXT_PUBLIC_.*SECRET`, `postgres://` | Stage 1, Stage 9, pre-commit hook |

**Why RLS is the #1 failure:** in an AI-built Supabase app the browser talks almost directly to Postgres, so RLS is the only thing between one user and everyone else's data. The anon key is public by design — what matters is whether it can read rows it should not. Recurring generated-code failures: RLS never enabled; policies written as `using (true)`; INSERT policies that don't bind ownership (`with check (true)` lets a user insert a row with someone else's `user_id`); authorising on `user_metadata` (editable by the user — authorisation belongs in `app_metadata` or a server-controlled table); views/functions that bypass RLS (`security definer` functions; on Postgres 15+ create views with `security_invoker = true`); public buckets + service-role key in client code (the key bypasses RLS entirely and must live only on the server). Scale (secondary audits, indicative not exact): CVE-2025-48757 — ~10% of early scanned Lovable projects had tables open or gated by placeholder policies; ~70% of Lovable-built apps shipped with RLS disabled on at least one table. Sources: [Kamensky audit](https://kamensky.dev/en/blog/vibe-coded-app-security-supabase-rls-exposed-keys/), [DEV audit guide](https://dev.to/cpcai_studio/your-ai-built-apps-database-is-probably-public-a-20-minute-audit-29mm), [DEV RLS explainer](https://dev.to/fixier_audit/why-ai-generated-supabase-apps-leak-user-data-and-how-to-audit-row-level-security-before-launch-3kdj), [Lovable pentest methodology](https://vibe-eval.com/ai-pentest/lovable-pentesting/), [Quality Clouds on CVE-2025-48757](https://qualityclouds.ai/blog/lovable-security-checks-are-not-enough-why-every-team-needs-automated-platform-specific-code-review).

**Trap after 30 Oct 2026 (per the audit guide):** a new table in `public` no longer comes with default grants for API roles, so you may get `42501 permission denied` instead of an open table. The AI's quick fix — `grant all on public.orders to anon;` — makes the error go away and re-opens the hole. The narrow fix: grant only the privileges the client needs, to the one role that needs them, then enable RLS and write its policies in the same migration, and keep writes behind the service role.

**Fake payment (InstaPay-specific) (inference — no InstaPay docs consulted):** there is no card/webhook to verify automatically. Receipt upload ≠ payment. The order must stay in "awaiting payment verification" until a human admin confirms the transfer in the bank app and flips the status server-side. If the agent builds a "Pay with InstaPay" button that marks the order paid on click, that is a fake payment — reject it.

**Secrets:** any variable prefixed `NEXT_PUBLIC_` is bundled into client-side JavaScript. The Supabase service-role key bypasses all RLS; exposing it client-side gives any user full database access. Baseline: secrets in env vars, `.env` in `.gitignore`, committed `.env.example` with names and no values, a pre-commit hook (`gitleaks` / `trufflehog`) plus the same check in CI. If already committed, rotate the secret — rewriting history does not remove it from clones, forks or CI caches.

**What Antigravity cannot verify (inference):** a real InstaPay bank transfer, a real email/SMS delivery, or a real production secret — those need a human with the bank app / inbox / hosting dashboard. It also cannot prove security from a screenshot; only an API-level negative test can.

---

## PART 2 — Elevated prompt pack (paste one at a time, in order)

**How to use this pack:** run one prompt per mission. Use **Orchestrator** (Neon planner + Hydrogen executor, or Opus 5.5 planner + Sonnet 5.5 executor) for Stages 0–9; single Hydrogen only for trivial fixes; single Neon/Carbon/Opus only for the architecture/RLS design in Stages 0–2. Start each stage in **Planning mode**, approve the Implementation Plan + Task List, then let it implement. After each stage, do the human checkpoint (§1.6) before pasting the next prompt. If a stage drifts, restore the git commit/checkpoint and rerun with a better plan — do not patch it with ten follow-ups. Prompts are written for Antigravity but portable to Claude Code/Cursor (same `AGENTS.md` + staged structure; in Claude Code use plan mode, in Cursor use Plan Mode + checkpoints).

**Global rules that apply to every prompt below (also baked into Stage 0's `AGENTS.md`):** no mock/seed/placeholder products, prices, orders or users in production code paths; no localStorage or in-memory store as the source of truth for orders, cart, admin state or approvals; no fake admin (no browser `isAdmin` flag, no UI-only hiding — admin is a server-checked role); no hardcoded secrets, no `NEXT_PUBLIC_` prefix on any secret, no service-role key in client code; no order marked "paid" from client code or from an unverified upload alone; never weaken RLS/auth to make a test pass — if a query returns 42501/empty, fix the policy or the query, never add `using (true)`; no new dependencies, schema changes or renames without naming them in the plan first.

### STAGE 0 — Project brief + context files (do this first, approve before any feature)

```
You are setting up the project "Batch" — a bilingual (Arabic + English, RTL) bespoke
hoodie/T-shirt store for graduating seniors in Cairo, rebranding from YCM (@ycm.eg,
"Youth culture mode", bio "LESS NOISE, MORE STYLE").

GOAL: Create the project's standing context files so every later task has the same
ground truth. Do NOT build any storefront or feature in this task — only the files below.

SCOPE — create exactly these files at the repo root:
1. AGENTS.md — short (under 60 lines). Contents: tech stack (fixed: Next.js App Router +
   TypeScript + Tailwind CSS, Supabase: Postgres + Auth + Storage + RLS), commands
   (npm run dev / build / test / lint), and the NON-NEGOTIABLES list below.
2. docs/BATCH-BRIEF.md — the full project brief, containing ALL of these facts verbatim:
   - Brand: "Batch" (exact spelling/casing to be confirmed by the owner — do not invent a
     final spelling; use "Batch" everywhere for now).
   - Style: Flying Papers poster style — huge condensed display type, flat colours,
     6px card radius, 100px pill buttons, one big idea per screen, no drop shadows.
     Colours: Brick Red #e82c2a (accent, outlined actions/links only — never the primary
     CTA fill), Carbon #121212 (footer/inverse panels), Press Black #212529 (body text),
     Soft Grey #f2f2f2 (product card surfaces), Cream White #ffffff (page canvas).
     Icons: hand-drawn monoline sketch style (Say Briefly style), 1.5–2px stroke.
     Fonts: condensed display (Anton / Archivo Black class) for headlines, Inter for
     body/UI, JetBrains Mono for micro-labels/tags.
   - Starter catalogue (from the brand's own Shopify store ycm-egy-2.myshopify.com;
     owner to confirm prices before launch): Brown-white Ringer T-shirt LE 550,
     White-olive Ringer T-shirt LE 550, Blue striped shirt LE 600, Black Baby Tee LE 350,
     White Baby Tee LE 350. Currency: EGP. Do NOT invent other products or prices.
   - Size guides (from @ycm.eg Instagram highlights; exact ringer-tee numbers were NOT
     captured — do NOT invent them; show the measurement points and mark numbers as
     "to be confirmed by owner"): Ringer Tee S/M/L in cm (chest, front length, sleeve
     length, back width, arm width); sweatpants (inseam, rise, length, waist, S/M/L);
     zip-ups S: 65 length x 73 width, M: 67 x 75, L: 69 x 76.
   - Two users: CUSTOMER (browse, bespoke group order, upload design, size/quantity
     collection by order code, track by order code + phone, approve or bounce the design
     proof, pay) and ADMIN/owner (login-gated: products CRUD with variants/photos,
     tiered quantity pricing, discount codes, deposit %, order pipeline, proof upload,
     payment confirmation, messages inbox, bilingual content/FAQ/gallery editing,
     settings: WhatsApp, InstaPay details, production days).
   - Payments: InstaPay ONLY. No cash on delivery, no Vodafone Cash, no card. Flow:
     customer pays via InstaPay, uploads a receipt screenshot, admin confirms it.
     Receipt upload is evidence, NOT proof of payment — an order is never marked paid
     from client code or from the upload alone.
   - APPROVAL GATE (non-negotiable): bespoke work. No order may enter production or
     delivery before the customer approves the design proof. This must be enforced
     server-side (database policy / server code), not just by hiding a button.
   - Language: every customer-facing string in Arabic AND English (two stored fields,
     not auto-translate), RTL layout for Arabic.
3. .agents/rules/supabase.md — RLS-first rules: RLS enabled on every table; never use
   the service-role key in client code; never authorise on user_metadata (use
   app_metadata or a server-controlled table); storage buckets private by default.
4. .agents/rules/verification.md — the verification rule: every stage ends with
   `npm run build`, `npm test`, the named Playwright spec, and a browser click-through
   as TWO roles (allowed action works, forbidden action blocked); a Walkthrough with
   only happy-path screenshots is not done.
5. docs/STAGES.md — the 10-stage plan (Stage 0 context files; 1 foundation+deploy;
   2 data model + RLS; 3 storefront; 4 auth + roles; 5 bespoke order flow; 6 InstaPay +
   receipt + pipeline; 7 proof gate; 8 admin panel; 9 security review + launch), one
   line per stage with its goal.

NON-NEGOTIABLES (copy into AGENTS.md):
- No mock/seed/placeholder products, prices, orders or users in production code paths.
- No localStorage / in-memory store as source of truth for orders, cart, admin or approvals.
- No fake admin: no browser isAdmin flag, no UI-only hiding. Admin = server-checked role.
- No hardcoded secrets; no NEXT_PUBLIC_ prefix on any secret; no service-role key in
  client code.
- Never weaken RLS/auth to make a test pass. Fix the policy or the query instead.
- No new dependencies, schema changes or renames without naming them in the plan first.

ACCEPTANCE CRITERIA:
1. All five files exist and contain the facts above; no product, price or size number
   appears that is not in the brief.
2. AGENTS.md is under 60 lines.
3. No code, no dependencies installed, no database touched in this task.

OUT OF SCOPE: any UI, any database, any auth, any deployment.
VERIFY BY: listing the files and quoting back the approval gate and the InstaPay-only
rule from the files you wrote.
```

### STAGE 1 — Foundation: scaffold + deploy early

```
GOAL: A running Next.js + Supabase skeleton, deployed, with git and secret hygiene —
so every later stage is tested against a real deployed URL, not only a preview.

STACK (fixed, do not change): Next.js App Router + TypeScript + Tailwind CSS,
Supabase (Postgres + Auth + Storage). Package manager: npm. Repo: GitHub (owner's
account — do not create accounts; use the repo the owner provides).

SCOPE:
- Scaffold the Next.js app per docs/BATCH-BRIEF.md style tokens (Tailwind theme with
  the Batch colours and fonts; Flying Papers poster style: 6px cards, pill buttons,
  flat, no shadows). A placeholder home page with the wordmark "Batch" only.
- Wire Supabase client (anon key only, from env). Create .env.example listing variable
  names with NO values. Add .env* to .gitignore. Add a pre-commit secret scan
  (gitleaks or trufflehog) if it installs cleanly; if it does not, note it and move on.
- Set up npm scripts: dev, build, test (Playwright, empty suite for now), lint.
- Deploy to the owner's hosting (Vercel or the host the owner names) and confirm the
  deployed URL loads. Configure the Supabase Auth redirect URLs for BOTH localhost
  and the deployed URL.
- Commit with a clear message.

ACCEPTANCE CRITERIA:
1. `npm run build` passes with no errors.
2. `npm run lint` passes.
3. The deployed URL returns 200 and shows the "Batch" wordmark.
4. `git log` shows the commit; `git status` is clean.
5. No secret appears in the repo: grep for service_role, NEXT_PUBLIC_.*SECRET,
   postgres:// returns nothing; .env is not committed.

OUT OF SCOPE: catalogue, auth flows, orders, admin, payments, any real content.
VERIFY BY: running the build + lint, opening the deployed URL in the browser, and
pasting the grep output for the secret scan.
```

### STAGE 2 — Data model + RLS (the security foundation — use your strongest reasoning model here)

```
GOAL: The full database schema with row-level security on every table, and private
storage buckets — before any UI reads or writes a row.

SCOPE — create the schema via Supabase migrations (never by hand in the dashboard
without a matching migration file):
- Tables: products (name_en, name_ar, description_en, description_ar, category,
  base_price_egp, visible, featured, sort_order), product_variants (product_id,
  size, colour, price_egp, stock), orders (code, customer_name, customer_phone,
  status, deposit_percent, total_egp, paid_status, created_at), order_items
  (order_id, product_id, variant_id, qty, size, unit_price_egp), size_entries
  (order_id, name, size, qty), proofs (order_id, file_path, status:
  sent/approved/changes_requested, comment), messages (name, phone, text, status),
  discount_codes (code, percent, expires_at, usage_limit, used_count),
  price_tiers (product_id, min_qty, price_egp), faqs (question_en, question_ar,
  answer_en, answer_ar, sort_order), gallery_items (image_path, caption_en,
  caption_ar), settings (key, value_json — WhatsApp number, InstaPay number/QR,
  deposit %, production days, store open/closed, announcement text).
- Profiles/roles: an admin role stored in app_metadata or a server-controlled
  profiles table — NEVER in user_metadata and NEVER from a browser flag.
- RLS on EVERY table: products/variants/faqs/gallery public-read; orders/order_items/
  size_entries/proofs readable only by their owning customer (matched by order code +
  phone — design this carefully and document it in the plan) and by admins; all
  writes by customers only through server-checked paths; admin writes only for the
  admin role. No policy may be `using (true)` or `with check (true)`.
- Storage: two PRIVATE buckets — design-proofs and payment-receipts — with
  per-order folder policies. No public bucket.
- Seed script (scripts/seed-catalogue.ts, clearly named, never a fallback): inserts
  ONLY the five starter products from docs/BATCH-BRIEF.md with their exact prices.
  It must be idempotent (safe to run twice) and must never overwrite owner edits.

ACCEPTANCE CRITERIA:
1. `select tablename, rowsecurity from pg_tables where schemaname='public' and
   rowsecurity=false;` returns zero rows.
2. Logged-out probe with only the anon key: querying orders returns [] (or 401/403),
   never another customer's rows. Show the probe command and output.
3. A second test user cannot read the first test user's order via direct API call.
4. Both storage buckets are private; a direct file URL opened logged-out is denied.
5. Seed script inserts exactly the five catalogue products with the brief's prices.
6. `npm run build` passes.

OUT OF SCOPE: any page, any auth UI, any order flow.
VERIFY BY: running the SQL probes above and the logged-out bucket check in the
browser, and pasting the outputs. Do NOT verify by reading the policy code alone.
```

### STAGE 3 — Storefront (customer-facing, read-only catalogue)

```
GOAL: The public storefront in the Flying Papers style with Batch colours — home,
shop, product page, size guide — reading real data from Supabase, bilingual EN/AR.

SCOPE:
- Pages: home (giant display headline, one inline action, sketch mascot/illustration),
  shop grid (product cards: Soft Grey #f2f2f2 surfaces, 6px radius, price in EGP),
  product page (photos, variants, size selector), size-guide page (from
  docs/BATCH-BRIEF.md: ringer tee measurement points with numbers marked "to be
  confirmed by owner" where not captured; sweatpants points; zip-ups with the exact
  numbers S 65x73 / M 67x75 / L 69x76 — do not invent any other numbers),
  how-it-works section, past-batches gallery (starts EMPTY — no stock or invented
  photos; credit the Broke Millionaires bazaar in that section's text only), FAQ,
  contact/WhatsApp section.
- Bilingual: EN/AR toggle, RTL layout for Arabic, every string from two stored
  fields (no auto-translate).
- Style: follow docs/BATCH-BRIEF.md tokens exactly — Brick Red #e82c2a only for
  outlined actions/links, never as a filled primary CTA; flat, no shadows; 6px cards;
  100px pill buttons; hand-drawn monoline sketch icons (inline SVG, 1.5–2px stroke).

ACCEPTANCE CRITERIA:
1. All five seeded products render from Supabase (change a price in the database and
   confirm the page reflects it — proves it is not hardcoded).
2. EN/AR toggle switches all customer-facing strings and flips RTL correctly.
3. Size-guide page shows the zip-up numbers exactly as briefed and marks the ringer
   numbers as to be confirmed — no invented numbers anywhere.
4. No console errors; `npm run build` passes.
5. Mobile layout: hero headline scales, no horizontal overflow.

OUT OF SCOPE: cart, checkout, orders, admin, auth.
VERIFY BY: running the app in the browser, toggling EN/AR, and screenshotting home,
shop, product and size-guide pages at desktop and phone width.
```

### STAGE 4 — Auth + roles (customer vs admin, server-enforced)

```
GOAL: Login that distinguishes customer from admin, enforced on the server — so the
admin area is real, not a hidden button.

SCOPE:
- Supabase Auth, email + password. Admin account created by the owner (do NOT invent
  credentials; the owner supplies the admin email, and the first admin is set by the
  owner in the Supabase dashboard or a one-time script the owner runs).
- Customers identify by order code + phone for tracking (no customer accounts needed
  at launch); admin logs in with email + password.
- Role check in TWO places: RLS policies (Stage 2) AND server code (middleware /
  server actions re-verify the session and role on every admin route and mutation).
  Never trust a userId or isAdmin flag sent from the browser.
- Protected route /admin redirects logged-out users to login and non-admin users to
  a 403 page.

ACCEPTANCE CRITERIA (prove both directions):
1. Admin logs in and reaches /admin; logged-out user visiting /admin is redirected.
2. A logged-in non-admin calling an admin API route directly gets 403.
3. Customer A cannot read Customer B's order via direct API call (repeat Stage 2
   probe with real accounts).
4. Auth works on the DEPLOYED URL (not only localhost): login, logout, protected
   route — show the deployed-URL test.
5. `npm run build` and `npm test` pass.

OUT OF SCOPE: order creation, payments, proof flow, admin features (Stage 8).
VERIFY BY: browser click-through as admin, as non-admin and logged-out, plus the
direct-API 403 probes, with outputs pasted.
```

### STAGE 5 — Bespoke order flow (design upload, group sizes, tiered pricing)

```
GOAL: A customer can place a bespoke group order end to end, and the order exists in
Supabase — not in the browser.

SCOPE:
- Order form: choose product + variant, upload design file (to the private
  design-proofs bucket), enter group details (university/faculty, batch year,
  contact name + phone), quantity.
- Size/quantity collection: after the order is created, anyone with the order code
  can add size entries (name, size, qty) — no login required, code only. The running
  total and per-size breakdown are visible on the order page.
- Tiered pricing computed SERVER-side from price_tiers (e.g. cheaper per piece at
  higher quantities — use the tiers the owner sets; do not hardcode tier thresholds
  or prices). The total shown to the customer must equal the server-computed total.
- Order tracking page: enter order code + phone, see status stepper and totals.
- Status pipeline: new → proof_sent → approved → in_production → ready → delivered
  (or cancelled). Statuses change only through server-checked transitions.

ACCEPTANCE CRITERIA:
1. Place a real order in the browser; the row exists in Supabase Table Editor with
   the correct server-computed total (prove the total is not computed in the browser
   by changing a tier in the database and re-checking).
2. Add a size entry by order code only; it appears in the order and in Supabase.
3. Reload the page and restart the dev server — the order and its sizes are still
   there (proves it is not localStorage).
4. Tracking by code + phone shows the order; a wrong phone shows nothing.
5. `npm run build` and `npm test` pass.

OUT OF SCOPE: payments, proof approval, admin panel.
VERIFY BY: browser click-through of the full flow, the Supabase Table Editor check,
and the reload/restart persistence check.
```

### STAGE 6 — InstaPay checkout + receipt upload + order pipeline

```
GOAL: InstaPay-only checkout with receipt upload and admin payment confirmation —
with "paid" gated on human confirmation, never on a click.

SCOPE:
- Checkout shows InstaPay as the ONLY payment method, with the InstaPay number/QR
  from settings (admin-editable, never hardcoded by you).
- Customer uploads a receipt screenshot to the private payment-receipts bucket.
  Validate: image file only, size limit, clear error messages.
- Order stays in paid_status = "awaiting_verification" after upload. ONLY an admin,
  after confirming the transfer in the bank app, can flip it to "paid" server-side.
- Admin order list shows status, deposit due vs paid, and receipt thumbnails.
- Deposit: configurable % in settings; the order shows deposit due and balance due.

ACCEPTANCE CRITERIA (prove both directions):
1. Complete a checkout in the browser; order is "awaiting_verification" and the
   receipt file exists in the private bucket.
2. Attempt to mark an order paid from the browser/client (direct API call without
   admin role) — it must fail with 403 / no change.
3. Admin confirms payment; status becomes "paid" and is visible to the customer.
4. Logged-out user opening a direct receipt file URL is denied.
5. `npm run build` and `npm test` pass.

OUT OF SCOPE: card payments, Vodafone Cash, COD — do NOT add them. Proof approval
(Stage 7), admin product editing (Stage 8).
VERIFY BY: the browser flow plus the negative API probe in (2) and the logged-out
bucket check in (4), with outputs pasted.
```

### STAGE 7 — The proof / approval gate (the business rule — prove it both ways)

```
GOAL: The bespoke approval gate, enforced server-side: no order enters production
before the customer approves the proof.

SCOPE:
- Admin uploads a mockup/proof to the order (private bucket) and marks it "sent",
  with an optional comment. Customer sees the proof on the tracking page and can
  APPROVE or REQUEST CHANGES (with a comment). Requesting changes returns the order
  to the admin for a new proof.
- Server enforcement: the transition to "in_production" is rejected unless
  proofs.status = approved for that order. Enforce in the database (policy /
  constraint / server function) AND in server code — not only in the UI.
- Customer-visible proof status: uploaded → proof ready → approved → in production.

ACCEPTANCE CRITERIA — ALL FOUR must be demonstrated with evidence:
1. NEGATIVE (UI): before approval, admin tries to move the order to "In production"
   in the UI — it must refuse with a clear message.
2. NEGATIVE (API): before approval, a direct Supabase/API call tries to set status =
   in_production — it must fail (403 / row unchanged). A UI-only refusal is a FAIL.
3. POSITIVE: customer approves the proof → admin moves the order to "In production"
   → status changes and the customer sees it on refresh.
4. CROSS-CUSTOMER NEGATIVE: Customer B tries to approve Customer A's proof via
   direct API call — it must fail.
5. `npm run build` and `npm test` pass.

OUT OF SCOPE: admin product editing, discount codes, content editing.
VERIFY BY: running all four tests in the browser + API probes and pasting the
observed result for each. If any negative test is not shown, this stage is NOT done.
```

### STAGE 8 — Admin panel (the owner's control room)

```
GOAL: A PIN/login-gated admin panel where the owner runs the whole shop — products,
pricing, orders, proofs, messages, content, settings.

SCOPE (all server-checked, admin role only):
- Dashboard: order counts by status, revenue (paid only), recent orders.
- Products CRUD with photos (private bucket), variants, stock, visible/draft toggle,
  featured flag, sort order. Deleting a product requires confirmation and must not
  delete past orders' history.
- Pricing: edit base/variant prices, tiered quantity pricing editor, discount codes
  (create, % off, expiry, usage limit), deposit % setting.
- Orders: list with search/filter (status, date, customer, batch), order detail
  (customer, items, sizes, design files, deposit/balance, address, notes), status
  pipeline clicks, export to CSV.
- Proofs: upload mockup, approve/reject/request-changes with comment (see Stage 7).
- Messages inbox: contact-form messages with reply-by-WhatsApp link.
- Content: edit homepage hero text + banner, past-batches gallery, FAQ entries,
  announcement bar — in Arabic AND English.
- Settings: WhatsApp number, InstaPay number/QR, shipping/pickup, production days,
  store open/closed toggle. Payment secrets are NEVER stored here and NEVER in code.

ACCEPTANCE CRITERIA:
1. Admin creates a product in the panel → it appears in the shop; edits a price →
   the shop and the server-computed totals update; deletes a product → it disappears
   from the shop but past orders keep their history.
2. Admin moves an order through the pipeline; each change is visible to the customer.
3. A non-admin calling any admin mutation directly gets 403 (re-run Stage 4 probes).
4. All admin labels are in English; all customer-facing content edited here is
   bilingual.
5. `npm run build` and `npm test` pass.

OUT OF SCOPE: changing code, domain/DNS, payment secrets, multi-staff roles (one
owner account at launch).
VERIFY BY: browser click-through as admin (create/edit/delete product, move an
order), plus the non-admin 403 probes.
```

### STAGE 9 — Security review + launch (do not skip, do not rush)

```
GOAL: Prove the store is safe to take real orders, then launch it.

SCOPE — run every check below and fix what fails; do not launch with open items:
1. RLS AUDIT on every table: list tables with RLS off (must be zero); review every
   policy for `using (true)` / `with check (true)` / grants to anon that are wider
   than needed; confirm admin authorisation uses app_metadata or a server table,
   never user_metadata or a browser flag.
2. NEGATIVE TESTS (re-run, on the DEPLOYED URL): logged-out orders probe; second
   customer reading the first customer's order; non-admin admin-route probe;
   proof-gate negatives from Stage 7; payment-paid negative from Stage 6.
3. STORAGE: both buckets private; direct file URLs denied logged-out; no public bucket.
4. SECRETS: grep the built JS bundle and the repo for service_role, sk_, postgres://,
   NEXT_PUBLIC_.*SECRET — must return nothing. Confirm .env is gitignored and
   .env.example has names only.
5. DATA: the five catalogue products have owner-confirmed prices; size-guide numbers
   are the brief's numbers only; no mock/seed data in production paths.
6. BACKUP/EXPORT: confirm the owner can export orders to CSV at any time; document
   the Supabase backup position in docs/LAUNCH.md.
7. PLAYWRIGHT SUITE: add/extend the suite to cover the permission matrix (Stage 4),
   the order flow (Stage 5), the payment flow (Stage 6) and the proof gate both ways
   (Stage 7). `npm test` must pass end to end.
8. LAUNCH: custom domain (owner's), final check of the deployed URL as a logged-out
   visitor, as a customer, and as admin.

ACCEPTANCE CRITERIA:
1. A written docs/LAUNCH.md listing every check above with PASS/FAIL and evidence
   (command + output) — no check may be marked pass on the basis of a screenshot
   alone for a security rule.
2. `npm run build`, `npm run lint`, `npm test` all pass on the deployed build.
3. Zero open security findings.

OUT OF SCOPE: new features. If a check fails, fix it and re-run — do not launch
around it.
VERIFY BY: the LAUNCH.md evidence log, reviewed by a human before the store is
announced.
```

---

## PART 3 — Human preparation checklist (before Stage 0)

**Accounts — all in the OWNER's name/email, never the developer's or the AI tool's:**
- [ ] Supabase project created by the owner (free tier to start) — the agent must never create it; it only connects to the credentials the owner pastes into `.env`.
- [ ] GitHub repo created by the owner; the agent works in a clone of it.
- [ ] Domain (if any) bought by the owner; DNS stays with the owner.
- [ ] Google account for Antigravity: confirm whether the Pro subscription is **trial or paid (non-trial)** — this decides Claude Opus/Sonnet 5.5 availability ([models table](https://antigravity.google/docs/models/)). If trial, expect Gemini-only until it converts.
- [ ] InstaPay number and QR ready (the owner's) — for settings, not for the agent to "integrate" (there is no InstaPay checkout API in this build; it is a manual pay + receipt-confirm flow).

**Assets — gather before Stage 3, or the agent will invent placeholders:**
- [ ] Product photos (real, one per product minimum, ideally per colour) — the gallery starts empty otherwise.
- [ ] Logo/wordmark file, or a decision that the wordmark is type-only.
- [ ] Ringer-tee size numbers (chest, front length, sleeve, back width, arm width, S/M/L in cm) — currently NOT captured; the site will show "to be confirmed" until the owner supplies them.
- [ ] Real prices confirmed (starter data is the 31 Aug 2026 Shopify crawl: LE 550 / 600 / 350 — the owner must confirm they are still current).
- [ ] One example of a real past batch (photos + faculty/year) for the gallery, or an explicit decision to launch with an empty gallery.

**Decisions — make these before Stage 5, they are baked into the data model:**
- [ ] Exact "Batch" spelling/casing (and whether the Instagram handle/domain/trademark checks are done).
- [ ] Who is the admin (one person; name + email) — staff roles come later.
- [ ] Deposit % and whether deposits are required before proof/production.
- [ ] Production lead time in days (for the "production days" setting and customer expectations).
- [ ] Tier thresholds (e.g. 1–11 / 12–24 / 25+) and whether discount codes stack with tiers.
- [ ] Delivery/pickup: Cairo pickup point, delivery fees per zone, free-shipping threshold (if any).

**What must NOT be delegated to the agent:**
- [ ] Creating any account in the owner's name; entering any password, secret or bank detail; making a real money transfer; publishing the store live / pointing the domain at it without a human review of Stage 9.
- [ ] Approving a proof or confirming a payment on a real order — those are human business decisions, not agent tasks.

**Inputs that make the away-from-Muse process succeed:**
1. **Use the Muse-built site as the living reference.** It already embodies the style (Flying Papers + Batch colours + sketch icons), the catalogue, the size guide, the InstaPay flow and the approval gate. Before Stage 3, show the agent screenshots of it and tell it "match this look and this flow" — a visual reference beats a paragraph of description. Keep it as the design/QA benchmark at every checkpoint.
2. **Never paste the whole brief into one mission.** The staged pack above is the process; the single biggest predictor of success in every source is small, verifiable steps with a human checkpoint between them.
3. **Approve the plan, not the code.** In Planning mode, interrogate the Implementation Plan before a line is written — wrong schema or wrong RLS design in Stage 2 costs ten times more to fix in Stage 8.
4. **Keep a decision log.** One file (`docs/DECISIONS.md`): every choice the owner makes (spelling, deposit %, tiers) with a date. Agents in fresh sessions read it instead of re-asking or guessing.
5. **Commit after every stage, deploy after Stage 1.** A green deploy early means every later failure is a code failure, not an environment mystery.
6. **Cross-model review at the two expensive gates.** Have the RLS design (Stage 2) and the final security review (Stage 9) checked by a different model family than the one that built them (e.g. built with Gemini, reviewed with Claude, or vice versa) — same-model self-review reinforces blind spots.
7. **Budget for verification, not just building.** Realistic shape: ~10 staged missions + a human click-through of every flow + the Stage 9 audit. Anyone promising "one prompt, done" is selling the demo, not the store.
8. **Own the accounts.** Supabase, GitHub, domain and InstaPay in the owner's name/email from day one — or the brand cannot move providers later.

---

## Sources (all checked 8 Dec 2026)

- Google Antigravity launch: https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform
- Antigravity models (official): https://antigravity.google/docs/models/
- Antigravity guide: https://flaviocopes.com/antigravity/
- Antigravity overview: https://www.ai-to-be-aware-of.com/cookbooks/antigravity
- Antigravity modes (Orchestrator / swarm / remote): https://www.neoteo.com/en/google-antigravity-agents-which-workflow-fits-your-coding-task
- Antigravity best practices: https://antigravitylab.net/en/articles/tips/best-practices
- Antigravity workflow acceleration: https://antigravitylab.net/en/articles/tips/antigravity-ai-workflow-speed-masterguide
- Agent-first workflow guide: https://antigravitylab.net/en/articles/agents/antigravity-agent-first-workflow-practical-guide
- Antigravity tactics (AGENTS.md, artifact-first): https://googledevscentralflorida.com/blog/tactics-to-master-antigravity/
- Orchestrator guide: https://orbtile.com/guides/google-antigravity-orchestrator
- Claude 5.5 in Antigravity: https://cloud.google.com/blog/products/ai-machine-learning/claude-opus-55-and-claude-sonnet-55-available-in-antigravity
- AGENTS.md / rules: https://learn.agenticoutputs.com/course-google-ai-tools/day-3-ide/agents-md-and-rules.html
- Claude Code best practices: https://frontiernow.dev/en/resources/articles/claude-code-best-practices-guide/ and https://skilly.sh/skills/dboeckli--ai-agent-skills--.claude--skills--cc-best-practices
- Claude Code plan-mode verification: https://bridge-terminal.com/atlas/blog/claude-code-plan-mode-verify-workflow/ and https://token.codenodex.com/en-US/docs/guides/claude-code/prompting-plan-mode/
- Spec-driven development: https://aiskillscentral.com/workflows/spec-driven-feature-build/
- Iterative refinement: https://claude-books.brandon-behring.dev/architect/chapters/d3-05-iterative-refinement/
- Cursor agent best practices: https://chatgptguide.ai/cursor-agent-mode-best-practices-real-codebases/ and https://docs.arantic.com/cursor/tips
- Playwright RBAC testing: https://scrolltest.com/playwright-rbac-role-based-access-testing/
- Supabase RLS audits: https://kamensky.dev/en/blog/vibe-coded-app-security-supabase-rls-exposed-keys/, https://dev.to/cpcai_studio/your-ai-built-apps-database-is-probably-public-a-20-minute-audit-29mm, https://dev.to/fixier_audit/why-ai-generated-supabase-apps-leak-user-data-and-how-to-audit-row-level-security-before-launch-3kdj
- Lovable pentest methodology: https://vibe-eval.com/ai-pentest/lovable-pentesting/
- CVE-2025-48757 context: https://qualityclouds.ai/blog/lovable-security-checks-are-not-enough-why-every-team-needs-automated-platform-specific-code-review
- Secrets in Next.js: https://www.askfairy.com/resources/how-to-avoid-secret-behind-next-public and https://kolega.ai/answers/how-do-i-keep-secrets-out-of-my-code

**Unverified / to confirm in-app before starting:** exact Antigravity version and whether "Mission" vs "Task" wording matches the guides; availability of `/swarm`, `/teamwork`, `/run-workflow` and Remote Agents on your plan; whether the Pro subscription is trial or paid (decides Claude 5.5 availability); no official maximum task length was found — the staged approach is risk management, not a vendor limit.
