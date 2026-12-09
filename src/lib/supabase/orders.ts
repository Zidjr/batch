import { createClient } from "./client";
import { isSupabaseConfigured } from "./env";
import type { Order, OrderItem, Proof, SizeEntry } from "@/types/database";

const ALLOWED_DESIGN_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "application/pdf",
]);

const MAX_DESIGN_BYTES = 15 * 1024 * 1024;

export interface CreateOrderInput {
  productId: string;
  variantId: string | null;
  customerName: string;
  customerPhone: string;
  university: string;
  faculty: string;
  batchYear: string;
  designFilePath: string;
  initialSize: string;
  initialQty: number;
  address: string;
  notes: string;
  discountCode: string;
}

export interface CreatedOrderSummary {
  order_id: string;
  code: string;
  total_egp: number;
  status: string;
  paid_status: string;
}

export interface OrderSizeSheet {
  code: string;
  university: string;
  faculty: string;
  batch_year: string;
  total_egp: number;
  size_entries: SizeEntry[];
}

export interface TrackedOrderBundle {
  order: Order;
  items: OrderItem[];
  size_entries: SizeEntry[];
  proofs: Proof[];
}

export async function uploadDesignFile(
  file: File
): Promise<{ path: string | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { path: null, error: "Supabase is not configured yet." };
  }
  if (!ALLOWED_DESIGN_TYPES.has(file.type)) {
    return {
      path: null,
      error: "Unsupported file type. Upload PNG, JPG, WEBP, SVG, or PDF.",
    };
  }
  if (file.size > MAX_DESIGN_BYTES) {
    return {
      path: null,
      error: "Design file exceeds the 15 MB size limit.",
    };
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const draftId = crypto.randomUUID().toLowerCase();
  const objectPath = `orders/draft-${draftId}/design/${safeName}`;

  const supabase = createClient();
  const { error } = await supabase.storage
    .from("design-proofs")
    .upload(objectPath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { path: null, error: error.message };
  }

  return { path: objectPath, error: null };
}

export async function createBespokeOrder(
  input: CreateOrderInput
): Promise<{ data: CreatedOrderSummary | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("create_bespoke_order", {
    p_product_id: input.productId,
    p_variant_id: input.variantId,
    p_customer_name: input.customerName,
    p_customer_phone: input.customerPhone,
    p_university: input.university,
    p_faculty: input.faculty,
    p_batch_year: input.batchYear,
    p_design_file_path: input.designFilePath,
    p_initial_size: input.initialSize,
    p_initial_qty: input.initialQty,
    p_address: input.address,
    p_notes: input.notes,
    p_discount_code: input.discountCode.trim() || null,
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as CreatedOrderSummary, error: null };
}

export async function fetchOrderSizeSheet(
  code: string
): Promise<{ data: OrderSizeSheet | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("get_order_size_sheet", {
    p_code: code.trim(),
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: (data as OrderSizeSheet | null) ?? null, error: null };
}

export async function addSizeEntryByCode(
  code: string,
  name: string,
  size: string,
  qty: number
): Promise<{ total_egp: number | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { total_egp: null, error: "Supabase is not configured yet." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("add_size_entry_by_code", {
    p_code: code.trim(),
    p_name: name.trim(),
    p_size: size.trim(),
    p_qty: qty,
  });

  if (error) {
    return { total_egp: null, error: error.message };
  }

  const parsed = data as { total_egp?: number } | null;
  return { total_egp: parsed?.total_egp ?? null, error: null };
}

export async function trackOrderByCodeAndPhone(
  code: string,
  phone: string
): Promise<{ data: TrackedOrderBundle | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("get_order_by_code_and_phone", {
    p_code: code.trim(),
    p_phone: phone.trim(),
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: (data as TrackedOrderBundle | null) ?? null, error: null };
}
