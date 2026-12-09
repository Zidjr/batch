/**
 * One-time CLI helper for the owner to promote an existing Supabase Auth user
 * to admin in BOTH app_metadata AND public.profiles.
 * NEVER import this script from src/.
 *
 * Usage:
 *   node --env-file=.env.local scripts/promote-admin.ts --email owner@example.com
 */
import { createClient } from "@supabase/supabase-js";

function parseEmailArg(): string {
  const idx = process.argv.indexOf("--email");
  const email = idx >= 0 ? process.argv[idx + 1] : undefined;
  if (!email || !email.includes("@")) {
    throw new Error("Usage: node --env-file=.env.local scripts/promote-admin.ts --email <admin-email>");
  }
  return email.trim().toLowerCase();
}

async function main() {
  const email = parseEmailArg();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || url.includes("placeholder.supabase.co") || !serviceKey) {
    console.error(
      "Cannot promote admin: set real NEXT_PUBLIC_SUPABASE_URL and server-only SUPABASE_SERVICE_ROLE_KEY."
    );
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: listData, error: listErr } =
    await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (listErr) {
    throw new Error(`Failed listing users: ${listErr.message}`);
  }

  const target = listData.users.find(
    (u) => u.email?.toLowerCase() === email
  );
  if (!target) {
    throw new Error(
      `No Supabase Auth user found with email ${email}. Create the account in Supabase Auth first.`
    );
  }

  const { error: updateAuthErr } =
    await supabase.auth.admin.updateUserById(target.id, {
      app_metadata: { ...(target.app_metadata ?? {}), role: "admin" },
    });
  if (updateAuthErr) {
    throw new Error(`Failed updating app_metadata: ${updateAuthErr.message}`);
  }

  const { error: profileErr } = await supabase
    .from("profiles")
    .upsert(
      { id: target.id, email: target.email ?? email, role: "admin" },
      { onConflict: "id" }
    );
  if (profileErr) {
    throw new Error(`Failed updating profiles: ${profileErr.message}`);
  }

  console.log(`Promoted ${email} (${target.id}) to admin in app_metadata + profiles.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
