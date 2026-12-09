import { createClient } from "./client";
import { isSupabaseConfigured } from "./env";
import type {
  ContactMessage,
  DiscountCode,
  FaqItem,
  GalleryItem,
  MessageStatus,
  Order,
  PriceTier,
  Product,
  ProductStatus,
  ProductVariant,
  SiteSetting,
} from "@/types/database";

const ALLOWED_MEDIA_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);
const MAX_MEDIA_BYTES = 10 * 1024 * 1024;

// --- Admin Media Uploads (batch-media bucket, admin-write-only RLS) ---

export async function uploadAdminMediaImage(
  folder: "batches" | "products",
  file: File
): Promise<{ publicUrl: string | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { publicUrl: null, error: "Supabase is not configured yet." };
  }
  if (!ALLOWED_MEDIA_TYPES.has(file.type)) {
    return {
      publicUrl: null,
      error: "Image must be PNG, JPG, or WEBP.",
    };
  }
  if (file.size > MAX_MEDIA_BYTES) {
    return {
      publicUrl: null,
      error: "Image exceeds the 10 MB size limit.",
    };
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const objectPath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName}`;
  const supabase = createClient();

  const { error } = await supabase.storage
    .from("batch-media")
    .upload(objectPath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { publicUrl: null, error: error.message };
  }

  const { data } = supabase.storage.from("batch-media").getPublicUrl(objectPath);
  return { publicUrl: data.publicUrl, error: null };
}

// --- Orders (admin detail edits) ---

export async function updateAdminOrderDetails(
  id: string,
  patch: Partial<Pick<Order, "address" | "notes" | "deposit_percent">>
): Promise<{ data: Order | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  return {
    data: (data as Order | null) ?? null,
    error: error?.message ?? null,
  };
}

// --- Products ---

export async function fetchAdminProducts(): Promise<{
  data: Product[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) return { data: [], error: null };
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true });
  return {
    data: (data as Product[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function createAdminProduct(input: {
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  category: string;
  base_price_egp: number | null;
  image_paths: string[];
  status: ProductStatus;
  visible: boolean;
  featured: boolean;
  sort_order: number;
}): Promise<{ data: Product | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }
  if (input.base_price_egp !== null && !(input.base_price_egp > 0)) {
    return { data: null, error: "Price must be greater than 0 EGP or left TBC." };
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .insert(input)
    .select()
    .single();
  return {
    data: (data as Product | null) ?? null,
    error: error?.message ?? null,
  };
}

export async function updateAdminProduct(
  id: string,
  patch: Partial<Product>
): Promise<{ data: Product | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  return {
    data: (data as Product | null) ?? null,
    error: error?.message ?? null,
  };
}

export async function deleteAdminProduct(
  id: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  return { error: error?.message ?? null };
}

// --- Product Variants ---

export async function fetchAllProductVariants(): Promise<{
  data: ProductVariant[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) return { data: [], error: null };
  const supabase = createClient();
  const { data, error } = await supabase
    .from("product_variants")
    .select("*")
    .order("size", { ascending: true });
  return {
    data: (data as ProductVariant[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function createProductVariant(input: {
  product_id: string;
  size: string;
  colour: string;
  price_egp: number | null;
  stock: number;
}): Promise<{ data: ProductVariant | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("product_variants")
    .insert({
      ...input,
      size: input.size.trim(),
      colour: input.colour.trim(),
    })
    .select()
    .single();
  return {
    data: (data as ProductVariant | null) ?? null,
    error: error?.message ?? null,
  };
}

export async function updateProductVariant(
  id: string,
  patch: Partial<Pick<ProductVariant, "size" | "colour" | "price_egp" | "stock">>
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("product_variants")
    .update(patch)
    .eq("id", id);
  return { error: error?.message ?? null };
}

export async function deleteProductVariant(
  id: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("product_variants")
    .delete()
    .eq("id", id);
  return { error: error?.message ?? null };
}

// --- Price Tiers ---

export async function fetchAllPriceTiers(): Promise<{
  data: PriceTier[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) return { data: [], error: null };
  const supabase = createClient();
  const { data, error } = await supabase
    .from("price_tiers")
    .select("*")
    .order("min_qty", { ascending: true });
  return {
    data: (data as PriceTier[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function upsertPriceTier(
  productId: string,
  minQty: number,
  priceEgp: number
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase.from("price_tiers").upsert(
    { product_id: productId, min_qty: minQty, price_egp: priceEgp },
    { onConflict: "product_id,min_qty" }
  );
  return { error: error?.message ?? null };
}

export async function deletePriceTier(
  id: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase.from("price_tiers").delete().eq("id", id);
  return { error: error?.message ?? null };
}

// --- Discount Codes ---

export async function fetchDiscountCodes(): Promise<{
  data: DiscountCode[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) return { data: [], error: null };
  const supabase = createClient();
  const { data, error } = await supabase
    .from("discount_codes")
    .select("*")
    .order("created_at", { ascending: false });
  return {
    data: (data as DiscountCode[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function createDiscountCode(input: {
  code: string;
  percent: number;
  expires_at: string | null;
  usage_limit: number | null;
}): Promise<{ data: DiscountCode | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("discount_codes")
    .insert({
      code: input.code.trim().toUpperCase(),
      percent: input.percent,
      expires_at: input.expires_at || null,
      usage_limit: input.usage_limit || null,
      active: true,
    })
    .select()
    .single();
  return {
    data: (data as DiscountCode | null) ?? null,
    error: error?.message ?? null,
  };
}

export async function toggleDiscountCode(
  id: string,
  active: boolean
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("discount_codes")
    .update({ active })
    .eq("id", id);
  return { error: error?.message ?? null };
}

export async function deleteDiscountCode(
  id: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase.from("discount_codes").delete().eq("id", id);
  return { error: error?.message ?? null };
}

// --- Messages ---

export async function fetchAdminMessages(): Promise<{
  data: ContactMessage[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) return { data: [], error: null };
  const supabase = createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false });
  return {
    data: (data as ContactMessage[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function updateMessageStatus(
  id: string,
  status: MessageStatus
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("messages")
    .update({ status })
    .eq("id", id);
  return { error: error?.message ?? null };
}

// --- FAQs & Gallery ---

export async function fetchAdminFaqs(): Promise<{
  data: FaqItem[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) return { data: [], error: null };
  const supabase = createClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .order("sort_order", { ascending: true });
  return {
    data: (data as FaqItem[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function createAdminFaq(input: {
  question_en: string;
  question_ar: string;
  answer_en: string;
  answer_ar: string;
  sort_order: number;
}): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase.from("faqs").insert({
    ...input,
    visible: true,
  });
  return { error: error?.message ?? null };
}

export async function updateAdminFaq(
  id: string,
  patch: Partial<
    Pick<
      FaqItem,
      "question_en" | "question_ar" | "answer_en" | "answer_ar" | "visible" | "sort_order"
    >
  >
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase.from("faqs").update(patch).eq("id", id);
  return { error: error?.message ?? null };
}

export async function deleteAdminFaq(
  id: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  return { error: error?.message ?? null };
}

export async function fetchAdminGallery(): Promise<{
  data: GalleryItem[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) return { data: [], error: null };
  const supabase = createClient();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .order("sort_order", { ascending: true });
  return {
    data: (data as GalleryItem[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function createAdminGalleryItem(input: {
  image_path: string;
  caption_en: string;
  caption_ar: string;
  batch_label: string;
  sort_order: number;
}): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase.from("gallery_items").insert({
    ...input,
    visible: true,
  });
  return { error: error?.message ?? null };
}

export async function updateAdminGalleryItem(
  id: string,
  patch: Partial<
    Pick<
      GalleryItem,
      "image_path" | "caption_en" | "caption_ar" | "batch_label" | "visible" | "sort_order"
    >
  >
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("gallery_items")
    .update(patch)
    .eq("id", id);
  return { error: error?.message ?? null };
}

export async function deleteAdminGalleryItem(
  id: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("gallery_items")
    .delete()
    .eq("id", id);
  return { error: error?.message ?? null };
}

// --- Settings ---

export async function fetchAdminSettings(): Promise<{
  data: SiteSetting[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) return { data: [], error: null };
  const supabase = createClient();
  const { data, error } = await supabase.from("settings").select("*");
  return {
    data: (data as SiteSetting[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function saveAdminSetting(
  key: string,
  valueJson: Record<string, unknown>,
  isPublic = true
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("settings")
    .upsert(
      { key, value_json: valueJson, is_public: isPublic },
      { onConflict: "key" }
    );
  return { error: error?.message ?? null };
}

// --- CSV Export ---

function escapeCsvCell(raw: unknown): string {
  let str = raw === null || raw === undefined ? "" : String(raw);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildOrdersCsv(orders: Order[]): string {
  const headers = [
    "code",
    "customer_name",
    "customer_phone",
    "university",
    "faculty",
    "batch_year",
    "status",
    "paid_status",
    "total_egp",
    "deposit_due_egp",
    "created_at",
  ];
  const rows = orders.map((o) =>
    [
      o.code,
      o.customer_name,
      o.customer_phone,
      o.university,
      o.faculty,
      o.batch_year,
      o.status,
      o.paid_status,
      o.total_egp,
      o.deposit_due_egp,
      o.created_at,
    ]
      .map(escapeCsvCell)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}
