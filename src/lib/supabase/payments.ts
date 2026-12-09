import { createClient } from "./client";
import { isSupabaseConfigured } from "./env";
import type { Order, OrderItem, Proof, SizeEntry } from "@/types/database";

const ALLOWED_RECEIPT_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const MAX_RECEIPT_BYTES = 10 * 1024 * 1024;

export interface InstaPaySettings {
  handle: string;
  number: string;
  qr_path: string;
  deposit_percent: number;
}

export interface AdminOrderWithReceipt extends Order {
  receipt_signed_url: string | null;
  design_signed_url: string | null;
  items: OrderItem[];
  size_entries: SizeEntry[];
  proofs: Proof[];
}

export async function fetchInstaPaySettings(): Promise<{
  data: InstaPaySettings;
  configured: boolean;
}> {
  const empty: InstaPaySettings = {
    handle: "",
    number: "",
    qr_path: "",
    deposit_percent: 50,
  };

  if (!isSupabaseConfigured()) {
    return { data: empty, configured: false };
  }

  try {
    const supabase = createClient();
    const [{ data: instapayRow }, { data: depositRow }] = await Promise.all([
      supabase
        .from("settings")
        .select("value_json")
        .eq("key", "instapay_details")
        .eq("is_public", true)
        .maybeSingle(),
      supabase
        .from("settings")
        .select("value_json")
        .eq("key", "deposit_percent")
        .eq("is_public", true)
        .maybeSingle(),
    ]);

    const ip = (instapayRow?.value_json ?? {}) as {
      handle?: string;
      number?: string;
      qr_path?: string;
    };
    const dep = (depositRow?.value_json ?? {}) as { percent?: number };

    return {
      configured: true,
      data: {
        handle: typeof ip.handle === "string" ? ip.handle : "",
        number: typeof ip.number === "string" ? ip.number : "",
        qr_path: typeof ip.qr_path === "string" ? ip.qr_path : "",
        deposit_percent:
          typeof dep.percent === "number" ? dep.percent : empty.deposit_percent,
      },
    };
  } catch {
    return { data: empty, configured: true };
  }
}

export async function uploadPaymentReceipt(
  orderCode: string,
  file: File
): Promise<{ path: string | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { path: null, error: "Supabase is not configured yet." };
  }
  if (!ALLOWED_RECEIPT_TYPES.has(file.type)) {
    return {
      path: null,
      error: "Receipt must be an image file (PNG, JPG, or WEBP only).",
    };
  }
  if (file.size > MAX_RECEIPT_BYTES) {
    return {
      path: null,
      error: "Receipt image exceeds the 10 MB size limit.",
    };
  }

  const normalizedCode = orderCode.trim().toUpperCase();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const objectPath = `orders/${normalizedCode}/receipt/${Date.now()}-${safeName}`;

  const supabase = createClient();
  const { error } = await supabase.storage
    .from("payment-receipts")
    .upload(objectPath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { path: null, error: error.message };
  }

  return { path: objectPath, error: null };
}

export async function attachPaymentReceipt(
  code: string,
  phone: string,
  receiptPath: string
): Promise<{
  data: { code: string; paid_status: string; receipt_file_path: string } | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("attach_payment_receipt", {
    p_code: code.trim(),
    p_phone: phone.trim(),
    p_receipt_path: receiptPath,
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return {
    data: data as {
      code: string;
      paid_status: string;
      receipt_file_path: string;
    },
    error: null,
  };
}

export async function fetchAdminOrdersWithReceipts(): Promise<{
  data: AdminOrderWithReceipt[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { data: [], error: "Supabase is not configured yet." };
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  const orders = (data as Order[]) ?? [];
  const orderIds = orders.map((o) => o.id);

  let itemsList: OrderItem[] = [];
  let sizesList: SizeEntry[] = [];
  let proofsList: Proof[] = [];

  if (orderIds.length > 0) {
    const [itemsRes, sizesRes, proofsRes] = await Promise.all([
      supabase.from("order_items").select("*").in("order_id", orderIds),
      supabase.from("size_entries").select("*").in("order_id", orderIds),
      supabase
        .from("proofs")
        .select("*")
        .in("order_id", orderIds)
        .order("created_at", { ascending: false }),
    ]);
    itemsList = (itemsRes.data as OrderItem[]) ?? [];
    sizesList = (sizesRes.data as SizeEntry[]) ?? [];
    proofsList = (proofsRes.data as Proof[]) ?? [];
  }

  const enriched = await Promise.all(
    orders.map(async (order) => {
      const [receiptSigned, designSigned] = await Promise.all([
        order.receipt_file_path
          ? supabase.storage
              .from("payment-receipts")
              .createSignedUrl(order.receipt_file_path, 300)
          : Promise.resolve({ data: null }),
        order.design_file_path
          ? supabase.storage
              .from("design-proofs")
              .createSignedUrl(order.design_file_path, 300)
          : Promise.resolve({ data: null }),
      ]);

      return {
        ...order,
        receipt_signed_url: receiptSigned?.data?.signedUrl ?? null,
        design_signed_url: designSigned?.data?.signedUrl ?? null,
        items: itemsList.filter((i) => i.order_id === order.id),
        size_entries: sizesList.filter((s) => s.order_id === order.id),
        proofs: proofsList.filter((p) => p.order_id === order.id),
      };
    })
  );

  return { data: enriched, error: null };
}

export async function adminConfirmPayment(
  orderId: string
): Promise<{ data: Order | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_confirm_payment", {
    p_order_id: orderId,
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Order, error: null };
}
