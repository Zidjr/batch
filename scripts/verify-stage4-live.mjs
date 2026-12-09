/**
 * Live Stage 4 two-role auth & isolation probe.
 * Run once real Supabase URL + anon key + test credentials are configured:
 *   TEST_ADMIN_EMAIL=... TEST_ADMIN_PASSWORD=... TEST_CUSTOMER_EMAIL=... TEST_CUSTOMER_PASSWORD=... \
 *     node --env-file=.env.local scripts/verify-stage4-live.mjs
 */
import { createClient } from "@supabase/supabase-js";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url.includes("placeholder.supabase.co")) {
    console.log(
      "PENDING: Live Supabase credentials not configured yet. Set real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to run Stage 4 live probes."
    );
    process.exit(0);
  }

  const adminEmail = process.env.TEST_ADMIN_EMAIL;
  const adminPassword = process.env.TEST_ADMIN_PASSWORD;
  const customerEmail = process.env.TEST_CUSTOMER_EMAIL;
  const customerPassword = process.env.TEST_CUSTOMER_PASSWORD;

  if (!adminEmail || !adminPassword || !customerEmail || !customerPassword) {
    console.log(
      "PENDING: Provide TEST_ADMIN_EMAIL/PASSWORD and TEST_CUSTOMER_EMAIL/PASSWORD to run live two-role Stage 4 verification."
    );
    process.exit(0);
  }

  const customerClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: custErr } = await customerClient.auth.signInWithPassword({
    email: customerEmail,
    password: customerPassword,
  });
  if (custErr) throw new Error(`Customer login failed: ${custErr.message}`);

  const { data: custIsAdmin } = await customerClient.rpc("get_my_admin_status");
  if (custIsAdmin !== false) {
    throw new Error("SECURITY FAIL: non-admin customer passed get_my_admin_status");
  }

  const { error: forbiddenTransition } = await customerClient.rpc(
    "admin_transition_order_status",
    {
      p_order_id: "00000000-0000-0000-0000-000000000000",
      p_next_status: "approved",
    }
  );
  if (!forbiddenTransition) {
    throw new Error("SECURITY FAIL: non-admin executed admin_transition_order_status");
  }
  console.log("PASS: non-admin blocked from admin RPC:", forbiddenTransition.message);

  const adminClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: admErr } = await adminClient.auth.signInWithPassword({
    email: adminEmail,
    password: adminPassword,
  });
  if (admErr) throw new Error(`Admin login failed: ${admErr.message}`);

  const { data: admIsAdmin } = await adminClient.rpc("get_my_admin_status");
  if (admIsAdmin !== true) {
    throw new Error("FAIL: admin account did not pass get_my_admin_status");
  }
  console.log("PASS: admin account verified server-side via get_my_admin_status");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
