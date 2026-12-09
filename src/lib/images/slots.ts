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

const REMOVED_PRODUCT_GALLERY_PATHS = new Set([
  "/images/products/blue-striped-shirt-3.jpg",
  "/images/products/blue-striped-shirt-4.jpg",
  "/images/products/fw25-hoodie-set-black-3.jpg",
  "/images/products/fw25-hoodie-set-black-4.jpg",
]);

const REPLACED_PRODUCT_GALLERY_PATHS: Record<string, string> = {
  "/images/products/white-olive-ringer-t-shirt-2.jpg":
    "/images/placeholders/ringer-tee-white-olive-placeholder-clean.jpg",
};

/**
 * Applies owner photo curations cleanly without deleting underlying asset files
 * or mutating shared database rows.
 */
export function curateProductGallery(paths: string[]): string[] {
  const seen = new Set<string>();
  const curated: string[] = [];

  for (const raw of paths) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const mapped = REPLACED_PRODUCT_GALLERY_PATHS[trimmed] ?? trimmed;
    if (REMOVED_PRODUCT_GALLERY_PATHS.has(mapped)) continue;
    if (!seen.has(mapped)) {
      seen.add(mapped);
      curated.push(mapped);
    }
  }

  return curated;
}

export const CURATED_PRODUCT_GALLERY_IMAGES: Record<string, string[]> =
  Object.fromEntries(
    Object.entries(PRODUCT_GALLERY_IMAGES).map(([slug, imgs]) => [
      slug,
      curateProductGallery(imgs),
    ])
  );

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
    return REPLACED_PRODUCT_GALLERY_PATHS[dbPath] ?? dbPath;
  }

  return slotPath;
}

/**
 * Resolves the full ordered image gallery for a product detail page.
 * Prefers custom owner-uploaded non-SVG DB paths when set, otherwise uses all synced real shots,
 * then applies curated replacements/exclusions.
 */
export function resolveProductGallery(
  slug: string,
  imagePaths?: string[] | null
): string[] {
  const slotGallery = CURATED_PRODUCT_GALLERY_IMAGES[slug] ??
    curateProductGallery(
      PRODUCT_GALLERY_IMAGES[slug] ?? [
        PRODUCT_SLOT_IMAGES[slug] ?? DEFAULT_PRODUCT_IMAGE,
      ]
    );
  const cleanDb = (imagePaths ?? []).map((p) => p.trim()).filter(Boolean);

  if (cleanDb.length > 0) {
    const svgSlotPath = `/images/products/${slug}.svg`;
    if (cleanDb.every((p) => p === svgSlotPath) && slotGallery.length > 0) {
      return slotGallery;
    }
    const curatedDb = curateProductGallery(cleanDb);
    return curatedDb.length > 0 ? curatedDb : slotGallery;
  }

  return slotGallery;
}
