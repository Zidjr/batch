# Batch — Build Brief (single source of truth)

*Compiled 2026-12-08 by Sara for Abdullah Zidan. Source copy: `batch-build-brief.md`. Everything below comes from the brand's own Instagram/Shopify or from the owner; anything marked "unconfirmed" / "to be confirmed by owner" must be confirmed, never invented.*

## 1. The brand

- **New name:** BATCH (all-caps typography-only primary wordmark in Obviously Normal Black; "Batch" in body copy; English-only mark — no Arabic lockup)
- **Rebranding from:** YCM — "Youth culture mode", Instagram [@ycm.eg](https://www.instagram.com/ycm.eg/), bio "LESS NOISE, MORE STYLE", Cairo-based business account, 569 followers, contact `ycm.egy@gmail.com`
- **Pivot:** from general streetwear products to **bespoke hoodies / T-shirts for seniors / graduating college students** in Cairo (class batches, one design per batch, group ordering)
- **Positioning:** minimal, clean, retro-leaning streetwear; drop model; video-first on Instagram; mid-range Egyptian price band LE 350–600
- **Social proof:** "Broke Millionaires" bazaar recaps on the Instagram highlights

## 2. Brand colours (owner-supplied)

| Name | Hex | Role |
|---|---|---|
| Brick Red | `#e82c2a` | Accent — outlined action borders/links only, lightweight interactive emphasis. **NEVER the primary CTA fill** |
| Carbon | `#121212` | Footer, inverse panels, darkest UI elements |
| Press Black | `#212529` | Primary body/paragraph text, hero supporting text |
| Soft Grey | `#f2f2f2` | Product card surfaces, elevated panels |
| Cream White | `#ffffff` | Page canvas, image backgrounds, nav fill, card surface base |

## 3. Style (owner-supplied prompt)

- **Layout & vibe — "Flying Papers" poster style:** Saturday-morning-cartoon poster style. One big idea / dominant display headline per screen, one supporting illustration, one inline action, generous breathing room. Flat colours, no drop shadows. Cards `6px` radius, buttons/tags `100px` pill radius. Borders do the work instead of shadows. Huge condensed display type (display 184–341px, tight 0.80–0.85 leading, 0.02em tracking). Confetti accent cards used one at a time, never side by side in the same row. Micro-copy in mono at 12px with tight leading (receipt texture).
- **Wordmark & Headlines font:** **Obviously** (`assets/fonts/obviously-demo/ObviouslyDemo-Black.otf`, Normal Black, weight `900`), with **Anton** as fallback (see `docs/DECISIONS.md`)
- **Body, Buttons & Labels font:** **Anton** (`@fontsource/anton`) — used only for body, buttons, and labels (Inter and JetBrains Mono are not headline fonts)
- **Dynamic logo system (Disney-style):** Primary logo is the typography-only all-caps `BATCH` wordmark (`assets/brand/batch-logo-*.svg`). The folded-stack symbol (`assets/brand/batch-symbol*.svg`) is secondary ONLY — used alone at tiny sizes (favicon, 32px avatar, woven tab). Never lock symbol + text together; no hoodie mark; no tagline inside the logo.
- **Brand patterns & guidelines:** 5 seamless tileable vector patterns in `assets/brand/` (mirrored to `public/brand/`): `pattern-swiss-grid.svg` (simple), `pattern-swiss-batch.svg` (advanced Batch garment/senior-drop edition), `pattern-folded-stack-light.svg`, `pattern-folded-stack-dark.svg`, and `pattern-woven-stripe.svg`. Full brand identity rules and Google Flow prompts live in `docs/BRAND-IDENTITY.md`. Note: `assets/fonts/obviously-demo/` are demo files — purchase the commercial Obviously license before launch.
- **Icons — "Say Briefly" style:** hand-drawn monoline sketch icons, `1.5–2px` stroke, slightly imperfect, unfilled. No photography for icons; product photos are real photos.
- **Do not use:** the Flying Papers violet palette (`#8584bd` etc.) — Batch colours only. No drop shadows, no gradients, no filled CTA buttons (outlined Brick Red actions + pill buttons only).

## 4. Starter catalogue (from the brand's own Shopify store)

Source: `http://ycm-egy-2.myshopify.com` (checked 2026-12-08; crawl dated 2026-08-31 — **owner to confirm current prices before launch**). Currency: **EGP**. Starter catalogue only; the admin must be able to change all of this. **Do NOT invent other products or prices.**

| Product | Price (LE) | Notes |
|---|---|---|
| Brown-white Ringer T-shirt | 550 | was LE 700 |
| White-olive Ringer T-shirt | 550 | was LE 700 |
| Blue striped shirt | 600 | was LE 850 |
| Black Baby Tee | 350 | was LE 450 |
| White Baby Tee | 350 | was LE 450 |
| FW25 Hoodie Set — Brown | TBC (no price yet) | Matching hoodie & sweatpants set; quote-only until owner confirms EGP price |
| FW25 Hoodie Set — Black | TBC (no price yet) | Matching hoodie & sweatpants set; quote-only until owner confirms EGP price |

## 5. Size guides & delivery/return policy (owner-confirmed)

- **Ringer T-shirt (Ringer Tee, cm, flat-lay):**
  - `S`: Chest `52`, Front length `67`, Sleeve length `20.5`, Back width `48`, Arm width `19.5`
  - `M`: Chest `54`, Front length `68.5`, Sleeve length `21.5`, Back width `50`, Arm width `20.5`
  - `L`: Chest `56`, Front length `70`, Sleeve length `22.5`, Back width `52`, Arm width `21.5`
- **Baby Tee (cm):**
  - `S`: Bust `37-42`, Waist `28-33`, Length `51`
  - `M`: Bust `38-43`, Waist `29-34`, Length `52`
  - `L`: Bust `39-44`, Waist `30-35`, Length `53`
- **Sweatpants (cm):**
  - `S`: Inseam `72.5`, Rise `31.5`, Length `104`, Waist `38`
  - `M`: Inseam `73.5`, Rise `33`, Length `106.5`, Waist `40`
  - `L`: Inseam `75`, Rise `34`, Length `109`, Waist `42`
- **Zip-ups (cm):** `S: 65 length × 73 width`; `M: 67 × 75`; `L: 69 × 76`.
- **FW25 Hoodie Set (cm):** numbers **to be confirmed by owner**.
- **Delivery & Return/Refund Policy:**
  - Delivery timeframe: `3–5 working days` (pre-orders `7–10 working days`)
  - Coverage: `Cairo, Giza, October, New Cairo`
  - Return / exchange: within `2 days`; Refund: within `7 days`

## 6. The two users

### CUSTOMER
- Browse products, see prices in EGP
- Place a **bespoke group order**: upload a design, enter batch/university details, collect sizes + quantities per classmate (size/quantity collection by order code)
- Track the order by order code + phone number, see the status stepper
- **Approve or request changes (bounce) on the design proof** (see §8)
- Pay via InstaPay and upload the receipt screenshot
- Contact the owner (WhatsApp link + contact form)

### ADMIN / owner (login-gated)
- **Products:** CRUD with photos, variants (size, colour, blank type), per-variant price and stock, draft / published / archived toggle, featured flag, sort order
- **Pricing:** edit base + per-variant prices; **tiered quantity pricing** (e.g. 1–11 / 12–24 / 25+ pcs, shown to customers and computed server-side); deposit amount or %; discount/promo codes (%, expiry, usage limit)
- **Orders:** list with search/filter (status, date, customer, batch); order detail (customer, items + sizes, design files, deposit paid / balance due, address, notes); **status pipeline: New → Proof sent → Approved → In production → Ready → Delivered / Cancelled**; export to CSV/Excel
- **Designs & proofs:** view/download customer design files; proof upload (mockup); approve / reject / request-changes with a comment; customer-visible design status
- **Content:** bilingual editing of homepage hero text + banner image, "How it works" steps, FAQ entries, past-batches gallery photos
- **Messages:** inbox of contact-form / "Start your batch" requests, reply via WhatsApp link
- **Settings:** WhatsApp number, payment details (InstaPay number/QR), shipping zones + fees, free-shipping threshold, production days, bilingual text (Arabic AND English fields, never auto-translate), store open/closed toggle, announcement bar
- **Must NOT be able to break:** no code/credentials/API-key access; no bulk delete of catalogue or orders; no deleting the admin account itself; no product published without a price or an image (validation)

## 7. Payments — InstaPay ONLY

- **InstaPay ONLY.** No cash on delivery, no Vodafone Cash, no card / Paymob at launch.
- Flow: customer pays via InstaPay → uploads a receipt screenshot on the order page → admin confirms the payment in the admin panel.
- **Receipt upload is evidence, NOT proof of payment — an order is never marked paid from client code or from the upload alone.**
- InstaPay number/QR must be editable by the admin in Settings, never hard-coded by the developer.

## 8. The approval gate (NON-NEGOTIABLE)

**APPROVAL GATE (non-negotiable): bespoke work. No order may enter production or delivery before the customer approves the design proof. This must be enforced server-side (database policy / constraint / server code), not just by hiding a button in the UI.** An order's status cannot move to "In production" without an approved proof.

## 9. Language, currency, market

- **Language:** every customer-facing string in Arabic AND English (two stored fields, not auto-translate), with RTL layout for Arabic.
- **Currency:** EGP. Prices stored as numbers, never text.
- **Market:** Cairo first, Egypt-wide later (to be confirmed). Senior/graduation batches at Egyptian universities.

## 10. Standard senior-merch flow (research, 2026-12-08)

Design → class vote / single approved proof → each student selects size and pays individually through a shared link where possible → deposit/payment deadline → production/delivery, commonly ~2 weeks internationally. Production: DTF as default for small multi-colour batches; screen printing once a confirmed design reaches ~25+ pieces; embroidery as a premium upsell. Hoodies outsell tees as the keepsake item. Main failure points: late ordering, size-collection chaos, spelling/name errors, cheap-looking blanks. No verified Egypt senior-merch pricing or named Cairo production partner was found — owner to supply.

## 11. Open questions for the owner

1. Instagram handle, domain, commercial Obviously font license (replacing `obviously-demo`), and Egyptian trademark (Class 25) checks — done or not? *(Wordmark spelling/casing locked as all-caps `BATCH`, English-only.)*
2. Real current products + prices (confirm or replace the Shopify starter list above)
3. Ringer-tee and sweatpants size-guide exact numbers
4. Deposit % and tiered-pricing thresholds
5. Production partner, MOQ, lead time, print method
6. Scope: Cairo only or Egypt-wide; first universities/faculties
7. Who is the admin (one person or staff later)?
8. InstaPay number/QR for the checkout page

## 12. Sources

- Instagram: https://www.instagram.com/ycm.eg/
- Shopify: http://ycm-egy-2.myshopify.com
- Style references supplied by the owner: "Flying Papers" (layout/poster style) and "Say Briefly" (sketch icons), https://saybriefly.com
