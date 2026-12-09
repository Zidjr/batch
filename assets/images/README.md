# Batch Swap-Ready Image Slots

Drop real photography, size-guide sheets, and delivery policy graphics into this folder using the matching base filenames. Running `npm run sync:images` (or automatically before `npm run dev` / `npm run build`) mirrors everything into `public/images/` and updates `src/lib/images/manifest.generated.ts` with zero code edits.

Supported extensions in priority order (highest wins when both exist):
`.webp` > `.avif` > `.jpg` > `.jpeg` > `.png` > `.svg`

## Slots

### `assets/images/products/`
- `brown-white-ringer-t-shirt.*`
- `white-olive-ringer-t-shirt.*`
- `blue-striped-shirt.*`
- `black-baby-tee.*`
- `white-baby-tee.*`
- `fw25-hoodie-set-brown.*`
- `fw25-hoodie-set-black.*`
- `default-garment.*` (fallback for newly added admin products without custom photo yet)

### `assets/images/gallery/`
- `batch-01.*`
- `batch-02.*`
- `batch-03.*`

### `assets/images/size-guides/`
- `zip-ups.*`
- `ringer-tee.*`
- `baby-tee.*`
- `sweatpants.*`
- `fw25-hoodie-set.*`

### `assets/images/delivery/`
- `delivery-policy.*`
