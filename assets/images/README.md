# Batch Image Assets & Slots

Real photography and highlight charts from `assets/images/real-images/INVENTORY.md` are now active across products, gallery, size guides, and delivery policy.

- **Real photos active:** `brown-white-ringer-t-shirt` (2 shots), `white-olive-ringer-t-shirt` (2 shots), `blue-striped-shirt` (4 shots), `fw25-hoodie-set-brown` (1 shot), `fw25-hoodie-set-black` (4 shots), 7 bazaar/studio gallery photos (`batch-01` .. `batch-07`), 6 Instagram size-guide charts (`zip-ups`, `ringer-tee`, `baby-tee`, `sweatpants`, `crewnecks`, `general-tee`), and both Instagram highlight policy screens (`delivery-policy`, `refund-and-returns`).
- **Placeholder photos only for baby tees:** `black-baby-tee` and `white-baby-tee` currently have no `@ycm.eg` photo and use web-sourced stand-in shots until Sara shoots/adds real baby-tee photos (`black-baby-tee.*`, `white-baby-tee.*`).
- **Sync:** Dropping new higher-priority files (`.webp > .avif > .jpg > .jpeg > .png > .svg`) into `assets/images/{products,gallery,size-guides,delivery}/` and running `npm run sync:images` (or `npm run build`) mirrors them to `public/images/` and updates `src/lib/images/manifest.generated.ts`.
