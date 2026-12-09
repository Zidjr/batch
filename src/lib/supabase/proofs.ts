import { createClient } from "./client";
import { isSupabaseConfigured } from "./env";
import type { Order, OrderStatus, Proof } from "@/types/database";

const ALLOWED_PROOF_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "application/pdf",
]);

const MAX_PROOF_BYTES = 15 * 1024 * 1024;

export async function adminUploadAndSendProof(
  orderId: string,
  orderCode: string,
  file: File,
  comment: string
): Promise<{ data: Proof | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }
  if (!ALLOWED_PROOF_TYPES.has(file.type)) {
    return {
      data: null,
      error: "Proof must be PNG, JPG, WEBP, SVG, or PDF.",
    };
  }
  if (file.size > MAX_PROOF_BYTES) {
    return { data: null, error: "Proof file exceeds 15 MB limit." };
  }

  const normalizedCode = orderCode.trim().toUpperCase();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const objectPath = `orders/${normalizedCode}/proof/${Date.now()}-${safeName}`;

  const supabase = createClient();
  const { error: uploadErr } = await supabase.storage
    .from("design-proofs")
    .upload(objectPath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadErr) {
    return { data: null, error: uploadErr.message };
  }

  const { data, error: rpcErr } = await supabase.rpc("admin_publish_proof", {
    p_order_id: orderId,
    p_file_path: objectPath,
    p_comment: comment.trim(),
  });

  if (rpcErr) {
    return { data: null, error: rpcErr.message };
  }

  return { data: data as Proof, error: null };
}

export async function adminTransitionOrderStatus(
  orderId: string,
  nextStatus: OrderStatus
): Promise<{ data: Order | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_transition_order_status", {
    p_order_id: orderId,
    p_next_status: nextStatus,
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Order, error: null };
}

export async function submitCustomerProofDecision(
  code: string,
  phone: string,
  proofId: string,
  decision: "approved" | "changes_requested",
  comment: string
): Promise<{
  data: { order_id: string; proof_status: string; order_status: string } | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("submit_proof_decision", {
    p_code: code.trim(),
    p_phone: phone.trim(),
    p_proof_id: proofId,
    p_decision: decision,
    p_comment: comment.trim(),
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return {
    data: data as {
      order_id: string;
      proof_status: string;
      order_status: string;
    },
    error: null,
  };
}
