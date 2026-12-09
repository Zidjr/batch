# Proof-Approval Gate (non-negotiable)

- Bespoke work: **no order enters `in_production`, `ready` or `delivered` before the customer approves the design proof.** Production starts only after approval — keep that line visible in the delivery policy copy.
- Enforced in the database, not just the UI: `trg_enforce_proof_approval_gate` rejects (`ERRCODE 42501`) any `orders.status` move to those states unless an `approved` row exists in `public.proofs` for the order. `admin_transition_order_status` also checks it.
- Pipeline: `new → proof_sent → approved → in_production → ready → delivered` (or `cancelled`). Statuses change only through server-checked transitions.
- Customer decides via `submit_proof_decision(code, phone, …)` → `approved` or `changes_requested` (comment required for changes). A different customer (wrong phone) must be blocked.
- Admin uploads proofs to the private `design-proofs` bucket via `admin_publish_proof`; customers get signed access only.
- Size collection by order code is blocked once the order is `in_production`, `ready`, `delivered` or `cancelled`.
- Tests must prove all four: (a) admin → `in_production` blocked before approval via UI **and** direct API; (b) allowed after customer approval; (c) Customer B cannot approve Customer A's proof; (d) status persists after reload/restart (Supabase, not browser state).
