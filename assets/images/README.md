# Batch Image Assets & Slots

Real `@ycm.eg` photography and Instagram highlight charts from `assets/images/real-images/INVENTORY.md` are active across the entire storefront (zero product placeholders):

- **5 Active Shop Products (13 real `.jpg` photos rendered via swipeable mobile / arrow+dot desktop carousel):**
  - `brown-white-ringer-t-shirt`: 2 photos
  - `white-olive-ringer-t-shirt`: 2 photos
  - `blue-striped-shirt`: 4 photos
  - `fw25-hoodie-set-brown`: 1 photo
  - `fw25-hoodie-set-black`: 4 photos
- **Gallery (`assets/images/gallery/`):** 7 real bazaar/studio photos (`batch-01.jpg` .. `batch-07.jpg`).
- **Size Guides (`assets/images/size-guides/`):** 6 real highlight charts (`zip-ups`, `ringer-tee`, `baby-tee`, `sweatpants`, `crewnecks`, `general-tee`) + `fw25-hoodie-set.svg` (TBC).
- **Delivery & Return Policy (`assets/images/delivery/`):** `delivery-policy.jpg` + `refund-and-returns.jpg`.
- **Sync:** Adding higher-priority files (`.webp > .avif > .jpg > .jpeg > .png > .svg`) into `assets/images/` and running `npm run sync:images` (or `npm run build`) mirrors them to `public/images/` and regenerates `src/lib/images/manifest.generated.ts`.
