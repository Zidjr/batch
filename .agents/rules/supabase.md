---
trigger: always_on
description: RLS-first Supabase security and private storage rules for Batch
---

# Supabase & RLS Rules

1. **RLS enabled on every table:** Every table in `public` must have Row-Level Security enabled (`alter table ... enable row level security`). Never leave a table without RLS.
2. **No permissive placeholder policies:** Never write `using (true)` or `with check (true)` policies. Every INSERT/UPDATE/DELETE/SELECT policy must explicitly bind ownership or server-verified role.
3. **Never use `service_role` in client code:** The Supabase `service_role` key bypasses all RLS and must live strictly in server-only environment variables. Never prefix any secret with `NEXT_PUBLIC_` and never commit `.env` files.
4. **Never authorise on `user_metadata`:** `user_metadata` is editable by the end user. Admin/owner authorisation must use `app_metadata` or a server-controlled table, and must be re-verified in server code (middleware / server actions / route handlers) in addition to RLS.
5. **Narrow privileges on new tables:** Never run `grant all on public.<table> to anon` (or `authenticated`) to silence `42501 permission denied`. Grant only the minimal explicit privileges required to the exact role that needs them, enable RLS, and write policies in the same migration.
6. **Views and functions:** Create Postgres 15+ views with `security_invoker = true`; avoid `security definer` functions unless strictly audited and bounded.
7. **Storage buckets private by default:** Both `design-proofs` and `payment-receipts` (and any product/admin media buckets requiring access control) must be private buckets with per-order/role folder policies. No unauthenticated direct URLs to customer designs, proofs, or payment receipts.
8. **Migrations only:** All schema, policy, trigger, constraint, and bucket changes must be committed as Supabase migration files — never made manually in the dashboard without a matching migration.
