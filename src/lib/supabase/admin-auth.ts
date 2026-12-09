import { createClient } from "./client";
import { isSupabaseConfigured } from "./env";

export type AdminSessionState =
  | "unconfigured"
  | "unauthenticated"
  | "forbidden"
  | "admin";

export interface AdminSessionResult {
  state: AdminSessionState;
  email: string | null;
  userId: string | null;
}

/**
 * Server-enforced admin check.
 * Re-verifies the Supabase Auth JWT via getUser() and checks the DB/app_metadata
 * role via get_my_admin_status() RPC. Never reads editable client claims or browser storage.
 */
export async function verifyAdminSession(): Promise<AdminSessionResult> {
  if (!isSupabaseConfigured()) {
    return { state: "unconfigured", email: null, userId: null };
  }

  const supabase = createClient();
  const { data: userData, error: userErr } = await supabase.auth.getUser();

  if (userErr || !userData.user) {
    return { state: "unauthenticated", email: null, userId: null };
  }

  const { data: isAdmin, error: rpcErr } = await supabase.rpc(
    "get_my_admin_status"
  );

  if (rpcErr || isAdmin !== true) {
    return {
      state: "forbidden",
      email: userData.user.email ?? null,
      userId: userData.user.id,
    };
  }

  return {
    state: "admin",
    email: userData.user.email ?? null,
    userId: userData.user.id,
  };
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<{ session: AdminSessionResult; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return {
      session: { state: "unconfigured", email: null, userId: null },
      error: "Supabase is not configured yet (placeholder URL active).",
    };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    return {
      session: { state: "unauthenticated", email: null, userId: null },
      error: error.message,
    };
  }

  const session = await verifyAdminSession();
  return { session, error: null };
}

export async function signOutAdmin(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  await supabase.auth.signOut();
}
