# Catalogue & Content

- **No hardcoded products, prices or names in `src/`** (a test greps `src/` for the starter product names). Products, variants, price tiers, FAQs, gallery items and settings load live from Supabase.
- Currency is EGP; prices are numeric columns, never text. Unconfirmed prices stay `NULL` and render "Price TBC" with a quote CTA — never invent a price (see migration `0005_nullable_tbd_pricing.sql`).
- Owner-confirmed facts live in `docs/BATCH-BRIEF.md` and `docs/DECISIONS.md`. Never invent size numbers, prices, policies, phone numbers or InstaPay details; mark unknowns "to be confirmed by owner".
- Size guides are **tables only** (all numbers kept, from `src/app/size-guide/page.tsx`); diagram images stay on disk but are not displayed.
- Delivery & production policy is rendered as verbatim text sections `01`–`04` plus the line "Production starts only after the customer approves the design proof." — no policy images.
- Past Batches: the Broke Millionaires bazaar is **one** merged batch entry (3 photos), credited to Broke Millionaires; no stock/invented photos.
- Placeholder photos must be real clean product stand-ins from `assets/images/real-images/placeholders/`, flagged with the bilingual "Placeholder photo" badge. **Never use stills taken from videos as product photos.**
- Image files are never deleted to remove them from a page — curate in code (`src/lib/images/slots.ts`).
