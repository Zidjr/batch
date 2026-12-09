# Secrets & Environment

- Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` may be `NEXT_PUBLIC_`. **Never** prefix any secret with `NEXT_PUBLIC_`.
- `SUPABASE_SERVICE_ROLE_KEY` is server/CLI-script only (`scripts/*.ts|mjs`). Never import it from `src/`, never ship it in the browser bundle.
- `.env*` is git-ignored except `.env.example`, which lists **names only, no values**. Never commit `.env` / `.env.local`.
- `.githooks/pre-commit` (enable with `git config core.hooksPath .githooks`) rejects `.env*` files and added lines matching `NEXT_PUBLIC_.*SECRET`, `postgres://`, `sk_live_`, `sk_test_`, or JWT literals. Do not put those literals in code, tests or test titles (docs/`.agents` are exempt).
- GitHub Actions supplies the public Supabase URL/anon key via repo variables, falling back to clearly-marked placeholders; `isSupabaseConfigured()` in `src/lib/supabase/env.ts` treats placeholders as "not configured".
- Never paste real keys/passwords into docs, commits or chat summaries. Rotate any secret that was ever committed.
