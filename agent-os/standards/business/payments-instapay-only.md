# Payments — InstaPay ONLY

- The only payment method is **InstaPay**. Never add COD, Vodafone Cash, card/Paymob, or any other method (the DB trigger `trg_enforce_payment_verification_gate` rejects non-`instapay` `payment_method`).
- Flow: customer transfers via InstaPay → uploads a receipt screenshot (private `payment-receipts` bucket, image only, ≤10 MB) → order sits at `paid_status = 'awaiting_verification'` → **only an admin** flips it to `'paid'` after checking the bank app.
- **A receipt upload is evidence, not proof of payment.** `paid` is never set from client code, from the upload, or from a button click. `attach_payment_receipt` can only set `awaiting_verification`.
- InstaPay handle/number/QR come from admin-editable `settings` rows — never hardcode them.
- Deposit % and balance due come from `settings` / order columns; show deposit due vs balance due, never hardcode percentages.
- Any change here needs a two-direction test: non-admin API attempt to mark paid fails (403/no change), admin confirmation succeeds and is visible to the customer.
