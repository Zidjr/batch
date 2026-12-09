import {
  DEFAULT_PRODUCT_IMAGE,
  DELIVERY_POLICY_IMAGE,
  GALLERY_SLOT_IMAGES,
  PRODUCT_SLOT_IMAGES,
  SIZE_GUIDE_SLOT_IMAGES,
} from "./manifest.generated";

export {
  DEFAULT_PRODUCT_IMAGE,
  DELIVERY_POLICY_IMAGE,
  GALLERY_SLOT_IMAGES,
  PRODUCT_SLOT_IMAGES,
  SIZE_GUIDE_SLOT_IMAGES,
};

/**
 * Resolves a product image path so every product card and detail view always
 * renders a non-empty, verified visual asset. When a database row points to the
 * built-in `.svg` slot path and a higher-priority raster drop-in (.webp/.jpg/.png)
 * has been placed in `assets/images/products/`, the synced raster file wins automatically.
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
