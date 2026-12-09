---
trigger: always_on
---

# Agent OS Standards (always on)

This project's standards are in `agent-os/standards/`. For every task in this repo:

1. Read `agent-os/standards/index.yml` first.
2. Read all matching standards before writing a plan or code:
   - **Always:** `global/tech-stack.md`, `global/secrets-and-env.md`, `business/payments-instapay-only.md`, `business/proof-approval-gate.md`, `business/catalogue-and-content.md`.
   - **UI / pages / copy / media:** `frontend/design-system.md`, `frontend/typography.md`, `frontend/i18n-bilingual-rtl.md`, `frontend/images-and-media.md`.
   - **Supabase / auth / admin / orders:** `database/rls-and-migrations.md`, `database/server-checked-admin.md`.
   - **Tests / releases:** `testing/verification.md`, `deployment/github-pages-static-export.md`.
3. Treat standards as binding (same weight as `AGENTS.md` NON-NEGOTIABLES). If a request conflicts with one, flag it and ask before proceeding.
4. When you change a pattern the standards describe, update the standard and `agent-os/standards/index.yml` in the same commit.
5. Scope: these standards apply to `Zidjr/batch` only; the Valiente restyle repo (`batch-valiente`) is separate.
