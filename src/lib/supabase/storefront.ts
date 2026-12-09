import { createClient } from "./client";
import { isSupabaseConfigured } from "./env";
import type {
  FaqItem,
  GalleryItem,
  PriceTier,
  Product,
  ProductVariant,
} from "@/types/database";

export const DEFAULT_OWNER_WHATSAPP = "+20 122 269 6632";

export function formatWhatsAppUrl(rawNumber: string): string {
  const digits = rawNumber.replace(/[^0-9]/g, "");
  if (!digits) return "";
  const normalized = digits.startsWith("0") ? `20${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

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

export interface StorefrontExtras {
  configured: boolean;
  faqs: FaqItem[];
  gallery: GalleryItem[];
  whatsappNumber: string;
  heroSubheadEn: string;
  heroSubheadAr: string;
  announcement: {
    enabled: boolean;
    textEn: string;
    textAr: string;
  };
}

export async function fetchStorefrontExtras(): Promise<StorefrontExtras> {
  const fallback: StorefrontExtras = {
    configured: false,
    faqs: [],
    gallery: [],
    whatsappNumber: DEFAULT_OWNER_WHATSAPP,
    heroSubheadEn: "",
    heroSubheadAr: "",
    announcement: { enabled: false, textEn: "", textAr: "" },
  };

  if (!isSupabaseConfigured()) {
    return fallback;
  }

  try {
    const supabase = createClient();
    const [{ data: faqs }, { data: gallery }, { data: settingsRows }] =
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
          .select("key, value_json")
          .in("key", ["whatsapp_number", "homepage_hero", "announcement"])
          .eq("is_public", true),
      ]);

    const settingsMap = new Map(
      ((settingsRows as Array<{ key: string; value_json: Record<string, unknown> }>) ?? []).map(
        (row) => [row.key, row.value_json ?? {}]
      )
    );

    const waValue = (settingsMap.get("whatsapp_number") ?? {}) as { number?: string };
    const heroValue = (settingsMap.get("homepage_hero") ?? {}) as {
      subhead_en?: string;
      subhead_ar?: string;
    };
    const annValue = (settingsMap.get("announcement") ?? {}) as {
      enabled?: boolean;
      text_en?: string;
      text_ar?: string;
    };

    const resolvedWa =
      typeof waValue.number === "string" && waValue.number.trim().length > 0
        ? waValue.number.trim()
        : DEFAULT_OWNER_WHATSAPP;

    return {
      configured: true,
      faqs: (faqs as FaqItem[]) ?? [],
      gallery: (gallery as GalleryItem[]) ?? [],
      whatsappNumber: resolvedWa,
      heroSubheadEn: typeof heroValue.subhead_en === "string" ? heroValue.subhead_en : "",
      heroSubheadAr: typeof heroValue.subhead_ar === "string" ? heroValue.subhead_ar : "",
      announcement: {
        enabled: Boolean(annValue.enabled),
        textEn: typeof annValue.text_en === "string" ? annValue.text_en : "",
        textAr: typeof annValue.text_ar === "string" ? annValue.text_ar : "",
      },
    };
  } catch {
    return { ...fallback, configured: true };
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
