# RLS & Migrations

- **Migrations only:** every schema, policy, trigger, constraint and bucket change is a numbered file in `supabase/migrations/` (`000N_description.sql`). Never change the live DB by hand without a matching migration.
- **RLS on every `public` table** (`ALTER TABLE … ENABLE ROW LEVEL SECURITY`). Currently 13 tables; the stage-2 and stage-9 specs assert zero tables with RLS off.
- **No permissive placeholder policies:** never `using (true)` / `with check (true)`. Policies bind ownership (`orders_select_owner_or_admin`) or `public.is_admin()`.
- **Narrow grants:** `REVOKE ALL … FROM anon, authenticated`, then grant only what each role needs. Never `GRANT ALL … TO anon` to silence `42501` — fix the policy/query instead.
- **Admin role = server-controlled only:** `public.is_admin()` reads `app_metadata.role` or `profiles.role`. **Never** `user_metadata`, never a browser flag.
- **Views** use `security_invoker = true`; avoid `SECURITY DEFINER` unless audited. Existing definer functions set `search_path` explicitly and `REVOKE ALL … FROM PUBLIC` before granting.
- **Customers (no accounts) act through code + phone RPCs**, not direct table access: `get_order_size_sheet`, `add_size_entry_by_code`, `attach_payment_receipt`, `submit_proof_decision`, plus admin RPCs `admin_publish_proof`, `admin_transition_order_status`. Totals are computed server-side from `price_tiers`.
- **Storage:** `design-proofs` and `payment-receipts` buckets are **private**; no `anon` SELECT; inserts scoped to `orders/<CODE>/…` or `orders/draft-<id>/…` prefixes.
- Seed data (`scripts/seed-catalogue.ts`) is idempotent, never imported by `src/`, and never overwrites owner edits.
- Full design reference: `docs/RLS-ARCHITECTURE.md`.
