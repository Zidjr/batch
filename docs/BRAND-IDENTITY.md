# Batch — Brand Identity, Dynamic Logo System & Google Flow Prompt Guide

*Standing brand reference for **Batch** (Cairo bespoke senior-merch streetwear studio). All colors, typography rules, logo constraints, and asset paths match `docs/BATCH-BRIEF.md`.*

---

## 1. Brand Strategy & Verbal Identity (Phase A — Locked)

### Origin & Pivot
- **Rebranding from:** YCM — *"Youth culture mode"* (`@ycm.eg`, bio *"LESS NOISE, MORE STYLE"*, Cairo, "Broke Millionaires" bazaar recaps).
- **Pivot:** From general streetwear drops to **bespoke hoodies and T-shirts for graduating university seniors in Cairo** — one custom design per class batch, ordered together via shared batch code, price band **LE 350–600**.

### Positioning & Core Promise
- **The enemy:** Disposable, boxy promotional blanks printed with cluttered graduation-cap clip art, ordered through chaotic WhatsApp spreadsheets, and forgotten after Senior Day.
- **Positioning statement:** For graduating university classes in Cairo who refuse cheap promotional merch, **Batch** is a bespoke streetwear studio that turns each class into one clean, limited drop — pairing retro-minimal garment taste with proof-approved, zero-chaos group ordering.
- **Core promise:** *Your class, made like a real drop — approved to the millimeter before a single piece is printed.*

### Two Audiences
| Audience | Who they are | Core pain | What Batch delivers |
|---|---|---|---|
| **The Batch Rep (Organizer)** | 1–3 students coordinating the class order | WhatsApp size chaos, name/design misprints, missed deadlines | One order code for group size collection, mandatory proof sign-off, live status stepper |
| **The Graduating Senior (Wearer)** | Every student in the graduating class | Paying for merch that looks like disposable promo swag or fits poorly | Streetwear-grade silhouette & print quality worn long after graduation |

### Personality — 3 Words
1. **Sharp** — edited, flat, high-contrast, zero visual clutter (*"less noise"*).
2. **Collectible** — feels like a numbered archival drop, not bulk corporate swag; subtle retro weight without nostalgia clichés.
3. **Composed** — organized, transparent, calm under deadline; takes the coordination burden off the batch rep.

### Bilingual EN / AR Voice & Guardrails
- **Logo script:** English-only (`BATCH` all-caps wordmark). Storefront UI, captions, and order flows run natively in **English and Egyptian-natural Arabic** (two stored fields, never literal auto-translation, RTL layout for Arabic).
- **Tone:** Direct, understated, peer-to-peer (smart Cairo creative studio talking to seniors — never stiff corporate *"Dear Valued Customer"*, never forced slang).
- **Tagline directions** *(for IG bio, hero copy, and packaging — **NEVER inside any logo**)*:
  1. *One drop per class.* / **إصدار واحد لكل دفعة.**
  2. *Less noise. Your batch.* / **دوشة أقل. دفعتك بطريقتك.**
  3. *Senior merch, made like streetwear.* / **هوديز الدفعة، بمستوى ستريت وير.**
- **Batch SAYS:**
  - *"Lock your proof before we print."* / *"اعتمد البروف قبل ما نطبع."*
  - *"One link. Every size. Zero spreadsheet chaos."* / *"لينك واحد لكل المقاسات، من غير لخبطة."*
  - *"Made for your class. Worn after graduation."* / *"معمول لدفعتك، عشان تلبسه بعد التخرج."*
- **Batch NEVER SAYS or USES:**
  - Graduation clichés (mortarboards, caps, tassels, diplomas, *"Memories that last forever!"*).
  - Bulk promo language (*"custom giveaways"*, *"cheap wholesale hoodies"*).
  - Fake luxury pretension or loud discount screaming (*"50% OFF HURRY!"*).

---

## 2. Visual System & Dynamic Logo Architecture (Phase B — Locked)

### Dynamic Logo System (Disney Model)
1. **PRIMARY LOGO — Typography-only `BATCH` wordmark:**
   - All-caps **`BATCH`** in **Obviously Normal Black** (`ObviouslyDemo-Black.otf`), delivered as pure `<path>` vector outlines (`437×120` viewBox, zero `<text>` tags).
   - Used on website headers, hero placements, garment chest/back prints, apparel boxes, and campaign visuals.
2. **SECONDARY MARK — Standalone Folded-Stack symbol:**
   - Three alternating folded garment slabs (`120×120` viewBox, zero hoodie silhouette so it covers both hoodies and tees).
   - Used **alone ONLY** where space cannot support the wordmark: browser favicons, 32px Instagram avatars, woven neck/hem tabs, and pattern repeats.
3. **Hard Lockup Rules (Do / Don't):**
   - **NEVER** lock the folded-stack symbol and the `BATCH` wordmark together into a combined logo.
   - **NEVER** put a tagline, founding year, or hoodie icon inside any logo file.
   - **NEVER** add gradients, drop shadows, 3D bevels, or distressed textures to any mark.
   - **Minimum clearspace:** Height of one folded slab (for the symbol) or height of the horizontal crossbar of `H` (for the wordmark) on all four sides.

### Verified Vector Asset Inventory (`assets/brand/` & `public/brand/`)
Both directories contain the exact same **12 standalone pure-vector `.svg` files** (zero `<text>`, zero gradients, zero filters):

| File | Role | Colors | Canvas |
|---|---|---|---|
| `batch-logo-primary.svg` | Primary wordmark (light surfaces) | Carbon `#121212` | `437×120` |
| `batch-logo-reversed.svg` | Primary wordmark (dark surfaces) | Cream White `#ffffff` | `437×120` |
| `batch-logo-mono-dark.svg` | Primary wordmark (monochrome print/UI) | Press Black `#212529` | `437×120` |
| `batch-logo-red.svg` | Primary wordmark (editorial Brick Red) | Brick Red `#e82c2a` | `437×120` |
| `batch-symbol.svg` | Secondary mark (favicon / avatar / tab) | Brick Red `#e82c2a` + Carbon `#121212` | `120×120` |
| `batch-symbol-reversed.svg` | Secondary mark (dark surfaces) | Brick Red `#e82c2a` + Cream White `#ffffff` | `120×120` |
| `batch-symbol-mono-dark.svg` | Secondary mark (1-color stamp / embroidery) | Press Black `#212529` | `120×120` |
| `pattern-swiss-grid.svg` | Simple seamless Swiss grid | `#ffffff`, `#f2f2f2`, `#212529`, `#e82c2a` | `96×96` |
| `pattern-swiss-batch.svg` | Advanced Batch Swiss garment-studio pattern | All 5 Batch colors | `256×256` |
| `pattern-folded-stack-light.svg` | Light half-drop folded-stack pattern | `#ffffff`, `#f2f2f2`, `#e82c2a` | `160×160` |
| `pattern-folded-stack-dark.svg` | Dark half-drop folded-stack pattern | `#121212`, `#212529`, `#e82c2a` | `160×160` |
| `pattern-woven-stripe.svg` | Vertical selvedge/ringer stripe pattern | `#ffffff`, `#f2f2f2`, `#212529`, `#e82c2a` | `80×80` |

### Locked 5-Color Palette & Roles
| Color | Hex | Usage Role |
|---|---|---|
| **Cream White** | `#ffffff` | Page canvas, image backgrounds, nav fill, card base |
| **Soft Grey** | `#f2f2f2` | Product card surfaces, elevated panels, tonal pattern fills |
| **Press Black** | `#212529` | Primary body/paragraph text, monochrome wordmark/symbol, registration marks |
| **Carbon** | `#121212` | Footer, inverse panels, primary `BATCH` wordmark, darkest UI surfaces |
| **Brick Red** | `#e82c2a` | Accent — outlined action borders, linked labels, lightweight emphasis. **NEVER the primary CTA fill** |

### Locked Typography Hierarchy
- **Wordmark & Headlines:** **Obviously** (`ObviouslyDemo-Black.otf` for the all-caps `BATCH` wordmark; Obviously family files in `assets/fonts/obviously-demo/`).
- **Body, Buttons & Labels:** **Anton** *(Inter and JetBrains Mono are not headline fonts).*
- **UI Grammar Coexistence:** Storefront layout uses **Flying Papers** flat-poster discipline (`6px` card radius, `100px` pill buttons, crisp flat borders, zero drop shadows, zero gradients) paired with **Say Briefly** `1.5–2px` hand-drawn monoline sketch UI icons. The brand marks themselves stay razor-clean geometric vector, never sketchy.

---

## 3. Google Flow Prompt Pack (Phase C — Exploration & Direction)

### How to Run in Google Flow (Option 1 Rules)
1. **Set aspect ratio in Flow's UI** before generating (do not paste Midjourney flags into prompts).
2. **Generate 3–4 candidates**, inspect each frame manually, and **edit don't re-roll** once a frame is ~80% right.
3. **Change one variable per round** (background surface, fabric color, camera distance) and evaluate against the 3 production tests in §5.

#### Prompt C1 — Visual Moodboard (`4:3` in Flow UI)
> A curated editorial brand moodboard for a modern Cairo streetwear studio making custom heavyweight hoodies and ringer T-shirts for graduating university classes. Flat-lay arrangement on a clean Cream White (#ffffff) studio table featuring swatches of heavyweight brushed cotton fleece in Carbon (#121212) and Soft Grey (#f2f2f2), crisp Swiss typographic grid specification cards with Brick Red (#e82c2a) registration marks, a folded-garment paper tag, and clean Press Black (#212529) ink samples. Retro-elegant mid-century Swiss graphic discipline, sharp minimalist composition, soft diffused natural daylight, zero clutter, zero graduation caps, zero gradients.

#### Prompt C2 — Wordmark Polish Exploration (`3:1` in Flow UI)
> Flat 2D vector graphic wordmark logo reading "BATCH" in uppercase, set in an ultra-heavy retro-modern geometric sans-serif with subtle ink-trap warmth and tight confident spacing. Solid Carbon (#121212) letterforms centered with generous breathing room on a solid Cream White (#ffffff) canvas. Sharp crisp vector edges, completely flat solid fill, clean typography-only mark with zero symbols, zero icons, zero taglines, zero gradients, and zero drop shadows.

#### Prompt C3 — Secondary Folded-Stack Symbol Exploration (`1:1` in Flow UI)
> Flat 2D geometric vector symbol representing three neatly stacked folded garments viewed from the side: three horizontal staggered bars with a clean semicircular fabric fold on alternating left and right ends and crisp ninety-degree cut edges on the opposite ends. The top layer is solid Brick Red (#e82c2a) and the lower two layers are solid Carbon (#121212), centered with generous negative space on a solid Cream White (#ffffff) canvas. Minimal Swiss mid-century precision, bold silhouette that remains razor-sharp at 32px favicon size, pure symbol with zero text, zero letters, zero hoodie outlines, and zero shadows.

#### Prompt C4 — Packaging Tissue Pattern Exploration (`1:1` in Flow UI)
> Top-down flat 2D seamless graphic surface pattern inspired by Swiss architectural grid systems and garment atelier specification sheets. Clean Cream White (#ffffff) background with ultra-fine Soft Grey (#f2f2f2) grid lines, crisp Press Black (#212529) tailor registration crosshairs, tiny folded-cloth swatch icons, and restrained Brick Red (#e82c2a) pinpoint accent squares arranged with generous open whitespace. Flat print-ready artwork with zero texture noise, zero 3D shading, and zero text.

---

## 4. Locked-Logo Mockups & Video Ident (Phase D — Flow Ingredients Workflow)

**CRITICAL:** Never ask a text-to-image model to redraw the `BATCH` letters inside a mockup prompt. Export a high-resolution transparent PNG of your chosen SVG (`batch-logo-primary.svg`, `batch-logo-reversed.svg`, or `batch-symbol.svg`) and upload it into Google Flow's **Ingredients / Reference** slot first.

#### Prompt D1 — Heavyweight Hoodie Chest Mockup (`4:5` in Flow UI · Ingredient: `batch-logo-reversed.png` or `batch-logo-primary.png`)
> Studio product photograph of a heavyweight brushed-fleece pullover hoodie in deep matte Carbon (#121212) laid flat on a clean Soft Grey (#f2f2f2) studio surface, viewed straight-on from above. Apply the uploaded Cream White (#ffffff) "BATCH" wordmark crisp and centered across the upper chest in realistic matte screen-print ink following the subtle natural cotton weave. Keep the uploaded logo geometry, letterforms, and proportions strictly identical with zero warping, zero extra symbols, and zero added text. Soft even diffused studio daylight with gentle realistic fabric drape.

#### Prompt D2 — Ringer T-Shirt Mockup (`4:5` in Flow UI · Ingredient: `batch-logo-primary.png`)
> Clean ecommerce product photograph of a folded-flat heavyweight cotton ringer T-shirt in Cream White (#ffffff) with thin Carbon (#121212) collar and sleeve trim, resting on a Soft Grey (#f2f2f2) studio background. Apply the uploaded Carbon (#121212) "BATCH" wordmark cleanly at chest scale on the upper left chest in flat matte print. Keep the uploaded logo geometry, spelling, and proportions strictly identical with zero repainting or extra graphics. Soft natural daylight, crisp cotton knit detail, minimalist composition.

#### Prompt D3 — Woven Neck / Hem Tab Mockup (`1:1` in Flow UI · Ingredient: `batch-symbol.png`)
> Extreme macro close-up studio photograph of a crisp Cream White (#ffffff) woven cotton garment neck label stitched neatly along the inside collar seam of a Carbon (#121212) heavyweight hoodie. Woven cleanly in the center of the label is ONLY the uploaded folded-stack symbol in Brick Red (#e82c2a) and Carbon (#121212) thread, with visible fine textile weave and clean side stitching. Keep the uploaded symbol geometry and proportions strictly identical with zero added text or extra icons. Soft directional window light highlighting the woven thread texture.

#### Prompt D4 — Senior Batch Drop Box & Tissue Packaging (`4:3` in Flow UI · Ingredients: `batch-logo-reversed.png` + `pattern-swiss-batch.png`)
> Clean 45-degree overhead studio photograph of a matte Carbon (#121212) apparel shipping box sitting half-open on a Cream White (#ffffff) surface. The outer lid carries the uploaded Cream White "BATCH" wordmark centered cleanly, and inside the box crisp Cream White wrapping tissue printed with the uploaded minimalist Swiss garment grid pattern folds neatly over a Dark Charcoal garment. Keep all uploaded logo geometry and pattern proportions strictly identical. Soft diffused studio lighting, zero clutter, sharp editorial realism.

#### Prompt D5 — Instagram Reels Logo Ident (Veo in Google Flow · `9:16` in Flow UI · Ingredient: `batch-logo-primary.png`)
> Minimalist Swiss editorial motion reveal centered on a clean Cream White (#ffffff) studio canvas. Thick matte Carbon (#121212) and Soft Grey (#f2f2f2) cardstock spec sheets glide smoothly out of frame with crisp mechanical precision to reveal the uploaded Carbon "BATCH" wordmark centered squarely in clean flat lighting, punctuated by a single thin Brick Red (#e82c2a) hairline registration tick settling beside the frame edge before clearing. Keep the uploaded logo geometry strictly stable with zero text warping or distortion. Steady locked-off overhead camera, soft natural paper texture, shallow studio light. Audio: crisp tactile cardstock slide followed by a clean low dry studio percussive tap.

---

## 5. Production & Legal Handoff Checklist

1. **Three-Test Evaluation Gate**
   - **Scale test:** `batch-symbol.svg` reads crisply at `32×32px` (IG avatar / favicon); `batch-logo-primary.svg` prints cleanly across a hoodie chest and on a 12cm sleeve/pocket print.
   - **One-color survival test:** `batch-logo-mono-dark.svg` and `batch-symbol-mono-dark.svg` hold full recognizability in pure 1-color `#212529` ink (embroidery, woven tags, thermal labels) and reversed `#ffffff` on `#121212`.
   - **Distinctiveness test:** Run reverse-image search on final renders before rollout.
2. **Font Licensing Gate (CRITICAL):**
   - `/Users/abdullah/Documents/Batch/assets/fonts/obviously-demo/` contains **Demo** OTF files (`ObviouslyDemo-Black.otf`). Purchase the full commercial **Obviously** font license (OH no Type Co.) before commercial storefront deployment or merchandise printing.
3. **Print & Production Specs:**
   - **DTF:** Default for smaller multi-color senior batches (high-res vector SVG/EPS exported at 300 DPI or vector PDF).
   - **Screen Printing:** Recommended once a confirmed batch reaches ~25+ pieces (1–2 spot colors: `#121212`, `#ffffff`, `#e82c2a`).
   - **Embroidery:** Use `batch-symbol-mono-dark.svg` or `batch-symbol.svg` for neck/hem tabs and small chest hits.
4. **Trademark Clearance (Egypt Class 25):**
   - Search **WIPO Global Brand Database** (image + wordmark search for `BATCH`) and complete an official **Egyptian Trademark Office clearance check in Class 25** (clothing, footwear, headgear) prior to commercial launch.
