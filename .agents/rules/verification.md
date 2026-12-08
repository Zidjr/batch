---
trigger: always_on
description: Stage verification loop and two-role negative-testing rules
---

# Verification Rules

1. **Run the full stage checks:** Every code stage ends with `npm run build`, `npm test`, the stage's named Playwright spec, and a browser click-through + direct API probes.
2. **Two-role verification (positive + negative):** Every stage touching auth, data access, or business logic must test as TWO roles (e.g. admin vs non-admin/logged-out, or Customer A vs Customer B) and prove both directions:
   - Allowed actions **work**.
   - Forbidden actions are **blocked** at the API/database level (e.g. HTTP 403 / empty / unchanged row) as well as in the UI.
3. **A Walkthrough with only happy-path screenshots is NOT done.** Every security or business rule must be verified with negative probes and real command/test outputs:
   - **Proof / approval gate:** UI refuses, direct API/DB update refuses before customer proof approval; succeeds after customer approval; Customer B cannot approve Customer A's proof.
   - **InstaPay payment verification:** Receipt upload leaves `paid_status = "awaiting_verification"`; non-admin API call to mark paid fails with 403; only admin flips to `"paid"` server-side.
   - **Persistence:** Reloading the page and restarting the dev server preserves orders, sizes, proofs, and statuses in Supabase (never `localStorage` or in-memory state).
4. **Do not verify by reading code alone or by screenshot alone** for any security or business rule.
5. **Failure protocol:** If any command, test, or probe fails, stop, report the exact failing command and output, and fix the underlying policy, query, or logic — never silently weaken a check, test assertion, or RLS policy to make a test pass.
