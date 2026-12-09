# Server-Checked Admin

- Admin is **never** inferred from UI state, `localStorage`, a `isAdmin` prop, or `user_metadata`.
- Always re-verify with `verifyAdminSession()` (`src/lib/supabase/admin-auth.ts`): `supabase.auth.getUser()` re-validates the JWT, then `get_my_admin_status()` RPC confirms the role. States: `unconfigured | unauthenticated | forbidden | admin`.
- `/admin` is wrapped by `AdminGate`: logged-out → login, non-admin → `/403`. This is UX only — the real enforcement is RLS + `is_admin()` and the RPCs, which must also reject non-admins (HTTP 403 / `42501`).
- Admin mutations go through `src/lib/supabase/admin-crud.ts` and admin RPCs; every new admin mutation needs a negative test (non-admin and logged-out are blocked at the API level).
- Edge Functions in `supabase/functions/` (`admin-guard`, `proof-signed-url`) must verify the caller's role server-side and never use `user_metadata`.
- First admin is created by the owner (`scripts/promote-admin.ts`, run by the owner). Never invent credentials.
- Admins cannot delete their own admin account (`trg_protect_admin_profile`).
