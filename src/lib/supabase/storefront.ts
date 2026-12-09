import { createClient } from "./client";
import { isSupabaseConfigured } from "./env";
import type {
  FaqItem,
  GalleryItem,
  PriceTier,
  Product,
  ProductVariant,
} from "@/types/database";

export interface StorefrontResult<T> {
  data: T;
  configured: boolean;
  error: string | null;
}

export async function fetchPublishedProducts(): Promise<
  StorefrontResult<Product[]>
> {
  if (!isSupabaseConfigured()) {
    return { data: [], configured: false, error: null };
  }
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("visible", true)
      .eq("status", "published")
      .order("sort_order", { ascending: true });

    if (error) {
      return { data: [], configured: true, error: error.message };
    }
    return {
      data: (data as Product[]) ?? [],
      configured: true,
      error: null,
    };
  } catch (err) {
    return {
      data: [],
      configured: true,
      error: err instanceof Error ? err.message : "Failed to load products",
    };
  }
}

export async function fetchProductBySlug(slug: string): Promise<
  StorefrontResult<{
    product: Product | null;
    variants: ProductVariant[];
    tiers: PriceTier[];
  }>
> {
  if (!isSupabaseConfigured()) {
    return {
      data: { product: null, variants: [], tiers: [] },
      configured: false,
      error: null,
    };
  }
  try {
    const supabase = createClient();
    const { data: product, error: prodErr } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("visible", true)
      .eq("status", "published")
      .maybeSingle();

    if (prodErr) {
      return {
        data: { product: null, variants: [], tiers: [] },
        configured: true,
        error: prodErr.message,
      };
    }

    if (!product) {
      return {
        data: { product: null, variants: [], tiers: [] },
        configured: true,
        error: null,
      };
    }

    const [{ data: variants }, { data: tiers }] = await Promise.all([
      supabase
        .from("product_variants")
        .select("*")
        .eq("product_id", product.id)
        .order("size", { ascending: true }),
      supabase
        .from("price_tiers")
        .select("*")
        .eq("product_id", product.id)
        .order("min_qty", { ascending: true }),
    ]);

    return {
      data: {
        product: product as Product,
        variants: (variants as ProductVariant[]) ?? [],
        tiers: (tiers as PriceTier[]) ?? [],
      },
      configured: true,
      error: null,
    };
  } catch (err) {
    return {
      data: { product: null, variants: [], tiers: [] },
      configured: true,
      error: err instanceof Error ? err.message : "Failed to load product",
    };
  }
}

export async function fetchStorefrontExtras(): Promise<{
  configured: boolean;
  faqs: FaqItem[];
  gallery: GalleryItem[];
  whatsappNumber: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      faqs: [],
      gallery: [],
      whatsappNumber: "",
    };
  }

  try {
    const supabase = createClient();
    const [{ data: faqs }, { data: gallery }, { data: whatsappSetting }] =
      await Promise.all([
        supabase
          .from("faqs")
          .select("*")
          .eq("visible", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("gallery_items")
          .select("*")
          .eq("visible", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("settings")
          .select("value_json")
          .eq("key", "whatsapp_number")
          .eq("is_public", true)
          .maybeSingle(),
      ]);

    const waValue = (whatsappSetting?.value_json ?? {}) as { number?: string };
    return {
      configured: true,
      faqs: (faqs as FaqItem[]) ?? [],
      gallery: (gallery as GalleryItem[]) ?? [],
      whatsappNumber: typeof waValue.number === "string" ? waValue.number : "",
    };
  } catch {
    return {
      configured: true,
      faqs: [],
      gallery: [],
      whatsappNumber: "",
    };
  }
}

export async function sendContactMessage(
  name: string,
  phone: string,
  text: string
): Promise<{ ok: boolean; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase not configured" };
  }
  const supabase = createClient();
  const { error } = await supabase.rpc("submit_contact_message", {
    p_name: name,
    p_phone: phone,
    p_text: text,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, error: null };
}
