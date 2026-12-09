import {
  DEFAULT_PRODUCT_IMAGE,
  DELIVERY_POLICY_IMAGE,
  GALLERY_SLOT_IMAGES,
  PRODUCT_GALLERY_IMAGES,
  PRODUCT_SLOT_IMAGES,
  REFUND_POLICY_IMAGE,
  SIZE_GUIDE_SLOT_IMAGES,
} from "./manifest.generated";

export {
  DEFAULT_PRODUCT_IMAGE,
  DELIVERY_POLICY_IMAGE,
  GALLERY_SLOT_IMAGES,
  PRODUCT_GALLERY_IMAGES,
  PRODUCT_SLOT_IMAGES,
  REFUND_POLICY_IMAGE,
  SIZE_GUIDE_SLOT_IMAGES,
};

/**
 * Only the two baby tees currently lack real @ycm.eg photography and use functional
 * web-sourced stand-in photos (per assets/images/real-images/INVENTORY.md).
 */
export const PRODUCT_PLACEHOLDER_SLUGS = new Set([
  "black-baby-tee",
  "white-baby-tee",
]);

/**
 * Resolves a product cover image so every card always renders a verified non-empty
 * image. Automatically upgrades stale `.svg` slot paths from Supabase to synced `.jpg`/`.webp`.
 */
export function resolveProductImage(
  slug: string,
  imagePaths?: string[] | null
): string {
  const slotPath = PRODUCT_SLOT_IMAGES[slug] ?? DEFAULT_PRODUCT_IMAGE;
  const dbPath = imagePaths?.[0]?.trim();

  if (dbPath) {
    const svgSlotPath = `/images/products/${slug}.svg`;
    if (dbPath === svgSlotPath && slotPath !== svgSlotPath) {
      return slotPath;
    }
    return dbPath;
  }

  return slotPath;
}

/**
 * Resolves the full ordered image gallery for a product detail page.
 * Prefers custom owner-uploaded non-SVG DB paths when set, otherwise uses all synced real shots.
 */
export function resolveProductGallery(
  slug: string,
  imagePaths?: string[] | null
): string[] {
  const slotGallery = PRODUCT_GALLERY_IMAGES[slug] ?? [
    PRODUCT_SLOT_IMAGES[slug] ?? DEFAULT_PRODUCT_IMAGE,
  ];
  const cleanDb = (imagePaths ?? []).map((p) => p.trim()).filter(Boolean);

  if (cleanDb.length > 0) {
    const svgSlotPath = `/images/products/${slug}.svg`;
    if (cleanDb.every((p) => p === svgSlotPath) && slotGallery.length > 0) {
      return slotGallery;
    }
    return cleanDb;
  }

  return slotGallery;
}
