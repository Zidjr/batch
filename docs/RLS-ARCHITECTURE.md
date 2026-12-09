# Batch — RLS & Security Architecture (Stage 2)

## 1. Admin Role Model
- `public.is_admin()` checks `(auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'` OR `public.profiles.role = 'admin'` for `auth.uid()`.
- `user_metadata` is **never** consulted.
- `trg_protect_admin_profile` blocks non-admins from changing `profiles.role` and prevents removing or deleting the last admin account.

## 2. Table Access Matrix (13 tables, all RLS-enabled)
| Table | `anon` SELECT | `authenticated` customer | `admin` (`is_admin()`) |
|---|---|---|---|
| `profiles` | None | SELECT own row only | SELECT / UPDATE |
| `products` | `visible = true AND status = 'published'` | Same | Full CRUD |
| `product_variants` | Parent product visible & published | Same | Full CRUD |
| `price_tiers` | Parent product visible & published | Same | Full CRUD |
| `faqs` | `visible = true` | Same | Full CRUD |
| `gallery_items` | `visible = true` | Same | Full CRUD |
| `settings` | `is_public = true` | Same | Full CRUD |
| `discount_codes` | None | None | Full CRUD |
| `orders` | None directly | SELECT own `user_id = auth.uid()` | Full CRUD (subject to DB gate triggers) |
| `order_items` | None directly | SELECT via own `orders.user_id` | Full CRUD |
| `size_entries` | None directly | SELECT via own `orders.user_id` | Full CRUD |
| `proofs` | None directly | SELECT via own `orders.user_id` | Full CRUD |
| `messages` | None directly | None directly | Full CRUD |

## 3. Customer `(code, phone)` Access & Server-Side Gates
- Anonymous / link-based customers never receive direct `SELECT` privileges on `orders`, `order_items`, `size_entries`, or `proofs`.
- All customer interactions flow through audited `SECURITY DEFINER` RPCs (`SET search_path = public, auth`):
  - `create_bespoke_order`: creates order (`status='new'`, `paid_status='unpaid'`, `payment_method='instapay'`), generates random `BCH-XXXXXX` code, computes tiered & discounted totals server-side (`compute_order_totals`).
  - `get_order_by_code_and_phone`: returns order + items + sizes + proofs **only** when both `code` and `normalize_egypt_phone(phone)` match; returns `NULL` on mismatch.
  - `get_order_size_sheet` & `add_size_entry_by_code`: non-PII batch size collection by `code` (blocked once order enters `in_production`, `ready`, `delivered`, or `cancelled`).
  - `attach_payment_receipt`: requires matching `(code, phone)`, sets `paid_status = 'awaiting_verification'` (never `'paid'`).
  - `submit_proof_decision`: requires matching `(code, phone)`, sets `proofs.status` to `'approved'` or `'changes_requested'`.
- **Hard Database Triggers (cannot be bypassed by API calls):**
  - `trg_enforce_proof_approval_gate`: blocks updating `orders.status` to `'in_production'`, `'ready'`, or `'delivered'` unless an `'approved'` row exists in `public.proofs` for that order (`ERRCODE = '42501'`).
  - `trg_enforce_payment_verification_gate`: rejects non-`'instapay'` `payment_method`, and rejects `paid_status = 'paid'` unless `public.is_admin()` or `service_role`.

## 4. Private Storage Buckets
- `design-proofs` (`public = false`, 15 MB limit)
- `payment-receipts` (`public = false`, 10 MB limit)
- No public bucket exists. `anon` has no `SELECT` policy on either bucket; `INSERT` is restricted to scoped per-order folder prefixes (`orders/BCH-XXXXXX/...` or `orders/draft-<id>/...`).
