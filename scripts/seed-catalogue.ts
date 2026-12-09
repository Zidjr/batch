/**
 * Standalone idempotent CLI seed script for the 7 starter Batch products.
 * NEVER import this file from src/ or client code paths.
 *
 * Run manually when setting up a fresh Supabase database:
 *   node --env-file=.env.local scripts/seed-catalogue.ts
 */
import { createClient } from "@supabase/supabase-js";

interface StarterProduct {
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  category: string;
  base_price_egp: number | null;
  compare_at_price_egp: number | null;
  image_paths: string[];
  status: "published";
  visible: boolean;
  featured: boolean;
  sort_order: number;
  colour: string;
}

const STARTER_PRODUCTS: StarterProduct[] = [
  {
    slug: "brown-white-ringer-t-shirt",
    name_en: "Brown-white Ringer T-shirt",
    name_ar: "تيشيرت رينجر بني وأبيض",
    description_en:
      "Starter Batch ringer tee in brown and white (price to be confirmed by owner).",
    description_ar:
      "تيشيرت رينجر باتش باللون البني والأبيض (السعر قيد التأكيد من المالك).",
    category: "ringer-tees",
    base_price_egp: 550,
    compare_at_price_egp: 700,
    image_paths: [
      "/images/products/brown-white-ringer-t-shirt.jpg",
      "/images/products/brown-white-ringer-t-shirt-2.jpg",
    ],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 1,
    colour: "Brown-white",
  },
  {
    slug: "white-olive-ringer-t-shirt",
    name_en: "White-olive Ringer T-shirt",
    name_ar: "تيشيرت رينجر أبيض وزيتوني",
    description_en:
      "Starter Batch ringer tee in white and olive (price to be confirmed by owner).",
    description_ar:
      "تيشيرت رينجر باتش باللون الأبيض والزيتوني (السعر قيد التأكيد من المالك).",
    category: "ringer-tees",
    base_price_egp: 550,
    compare_at_price_egp: 700,
    image_paths: [
      "/images/products/white-olive-ringer-t-shirt.jpg",
      "/images/products/white-olive-ringer-t-shirt-2.jpg",
    ],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 2,
    colour: "White-olive",
  },
  {
    slug: "blue-striped-shirt",
    name_en: "Blue striped shirt",
    name_ar: "قميص مخطط أزرق",
    description_en:
      "Starter Batch blue striped shirt (price to be confirmed by owner).",
    description_ar:
      "قميص باتش مخطط باللون الأزرق (السعر قيد التأكيد من المالك).",
    category: "shirts",
    base_price_egp: 600,
    compare_at_price_egp: 850,
    image_paths: [
      "/images/products/blue-striped-shirt.jpg",
      "/images/products/blue-striped-shirt-2.jpg",
      "/images/products/blue-striped-shirt-3.jpg",
      "/images/products/blue-striped-shirt-4.jpg",
    ],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 3,
    colour: "Blue striped",
  },
  {
    slug: "black-baby-tee",
    name_en: "Black Baby Tee",
    name_ar: "بيبي تي أسود",
    description_en:
      "Starter Batch black baby tee (price to be confirmed by owner).",
    description_ar: "بيبي تي باتش أسود (السعر قيد التأكيد من المالك).",
    category: "baby-tees",
    base_price_egp: 350,
    compare_at_price_egp: 450,
    image_paths: [
      "/images/products/black-baby-tee.jpg",
      "/images/products/black-baby-tee-2.jpg",
    ],
    status: "published",
    visible: true,
    featured: false,
    sort_order: 4,
    colour: "Black",
  },
  {
    slug: "white-baby-tee",
    name_en: "White Baby Tee",
    name_ar: "بيبي تي أبيض",
    description_en:
      "Starter Batch white baby tee (price to be confirmed by owner).",
    description_ar: "بيبي تي باتش أبيض (السعر قيد التأكيد من المالك).",
    category: "baby-tees",
    base_price_egp: 350,
    compare_at_price_egp: 450,
    image_paths: [
      "/images/products/white-baby-tee.jpg",
      "/images/products/white-baby-tee-2.jpg",
    ],
    status: "published",
    visible: true,
    featured: false,
    sort_order: 5,
    colour: "White",
  },
  {
    slug: "fw25-hoodie-set-brown",
    name_en: "FW25 Hoodie Set — Brown",
    name_ar: "طقم هودي FW25 — بني",
    description_en:
      "FW25 senior drop matching hoodie and sweatpants set in brown (price to be confirmed by owner).",
    description_ar:
      "طقم هودي وسويت بانتس FW25 باللون البني لدفعات التخرج (السعر قيد التأكيد من المالك).",
    category: "hoodie-sets",
    base_price_egp: null,
    compare_at_price_egp: null,
    image_paths: ["/images/products/fw25-hoodie-set-brown.jpg"],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 6,
    colour: "Brown",
  },
  {
    slug: "fw25-hoodie-set-black",
    name_en: "FW25 Hoodie Set — Black",
    name_ar: "طقم هودي FW25 — أسود",
    description_en:
      "FW25 senior drop matching hoodie and sweatpants set in black (price to be confirmed by owner).",
    description_ar:
      "طقم هودي وسويت بانتس FW25 باللون الأسود لدفعات التخرج (السعر قيد التأكيد من المالك).",
    category: "hoodie-sets",
    base_price_egp: null,
    compare_at_price_egp: null,
    image_paths: [
      "/images/products/fw25-hoodie-set-black.jpg",
      "/images/products/fw25-hoodie-set-black-2.jpg",
      "/images/products/fw25-hoodie-set-black-3.jpg",
      "/images/products/fw25-hoodie-set-black-4.jpg",
    ],
    status: "published",
    visible: true,
    featured: true,
    sort_order: 7,
    colour: "Black",
  },
];

const DEFAULT_SETTINGS = [
  { key: "deposit_percent", value_json: { percent: 50 }, is_public: true },
  {
    key: "production_days",
    value_json: {
      days: 5,
      standard_working_days: "3-5",
      preorder_working_days: "7-10",
    },
    is_public: true,
  },
  {
    key: "shipping_zones",
    value_json: {
      note: "Cairo, Giza, October, New Cairo · 3-5 working days (pre-orders 7-10 working days)",
      zones: ["Cairo", "Giza", "October", "New Cairo"],
    },
    is_public: true,
  },
  {
    key: "return_policy",
    value_json: { return_exchange_days: 2, refund_days: 7 },
    is_public: true,
  },
  { key: "store_open", value_json: { open: true }, is_public: true },
  { key: "whatsapp_number", value_json: { number: "" }, is_public: true },
  {
    key: "instapay_details",
    value_json: { handle: "", number: "", qr_path: "" },
    is_public: true,
  },
  {
    key: "announcement",
    value_json: { enabled: false, text_en: "", text_ar: "" },
    is_public: true,
  },
];

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || url.includes("placeholder.supabase.co") || !serviceKey) {
    console.error(
      "Cannot seed: provide real NEXT_PUBLIC_SUPABASE_URL and server-only SUPABASE_SERVICE_ROLE_KEY."
    );
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const item of STARTER_PRODUCTS) {
    const { colour, ...productRow } = item;
    const { error: upsertErr } = await supabase
      .from("products")
      .upsert(productRow, { onConflict: "slug", ignoreDuplicates: true });

    if (upsertErr) {
      throw new Error(`Failed seeding ${item.slug}: ${upsertErr.message}`);
    }

    const { data: existing, error: fetchErr } = await supabase
      .from("products")
      .select("id")
      .eq("slug", item.slug)
      .single();

    if (fetchErr || !existing) {
      throw new Error(`Failed fetching ${item.slug}: ${fetchErr?.message}`);
    }

    const variants = (["S", "M", "L"] as const).map((size) => ({
      product_id: existing.id,
      size,
      colour,
      blank_type: "standard",
      price_egp: item.base_price_egp,
      stock: 0,
    }));

    const { error: variantErr } = await supabase
      .from("product_variants")
      .upsert(variants, {
        onConflict: "product_id,size,colour,blank_type",
        ignoreDuplicates: true,
      });

    if (variantErr) {
      throw new Error(
        `Failed seeding variants for ${item.slug}: ${variantErr.message}`
      );
    }
  }

  const { error: settingsErr } = await supabase
    .from("settings")
    .upsert(DEFAULT_SETTINGS, { onConflict: "key", ignoreDuplicates: true });

  if (settingsErr) {
    throw new Error(`Failed seeding settings: ${settingsErr.message}`);
  }

  console.log(
    `Seeded ${STARTER_PRODUCTS.length} starter products and default settings (idempotent, existing owner edits preserved).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
