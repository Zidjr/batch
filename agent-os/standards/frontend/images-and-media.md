# Images & Video Pipeline

- Source assets live in `assets/images/{products,gallery,size-guides,delivery}` and `assets/images/real-images/placeholders/`; `scripts/sync-images.mjs` (run by `predev`/`prebuild`) mirrors them to `public/images/…` and generates `src/lib/images/manifest.generated.ts`. **Never hand-edit the generated manifest.**
- Multi-photo products use numbered files: `<slug>.jpg`, `<slug>-2.jpg`, `<slug>-3.jpg`… (format priority webp > avif > jpg > png > svg). Every product shows its photos in `ProductPhotoCarousel` (arrows/dots on desktop, swipe on mobile).
- Curate what shows in `src/lib/images/slots.ts` (`REMOVED_PRODUCT_GALLERY_PATHS`, `REPLACED_PRODUCT_GALLERY_PATHS`) instead of deleting files. Never delete an image file just to hide it.
- Real photos first; SVG placeholders are only a last resort. Placeholders need the bilingual "Placeholder photo" badge and `object-contain` framing (see `ProductPhotoCarousel`).
- Hero video lives at `public/videos/first-drop.mp4` — copy byte-for-byte from `assets/first-drop.mp4`, verify the byte size after any change, and never re-encode. Deploy checks must confirm `content-length: 1044840`.
- `images.unoptimized: true` (static export) — use `next/image` with `unoptimized`, `fill` + `object-cover/contain`, and always provide meaningful `alt`.
- Every page test checks for zero broken images (`naturalWidth > 0`); scroll lazy images into view before asserting.
