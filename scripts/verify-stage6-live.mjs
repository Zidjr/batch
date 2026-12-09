/**
 * Live Stage 6 InstaPay payment verification probe.
 * Run once real Supabase credentials are configured:
 *   node --env-file=.env.local scripts/verify-stage6-live.mjs
 */
import { createClient } from "@supabase/supabase-js";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url.includes("placeholder.supabase.co")) {
    console.log(
      "PENDING: Live Supabase credentials not configured yet. Set real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to run Stage 6 live probes."
    );
    process.exit(0);
  }

  const anonClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Logged-out / non-admin call to admin_confirm_payment MUST fail
  const { error } = await anonClient.rpc("admin_confirm_payment", {
    p_order_id: "00000000-0000-0000-0000-000000000000",
  });
  if (!error) {
    throw new Error("SECURITY FAIL: non-admin executed admin_confirm_payment");
  }
  console.log("PASS: non-admin admin_confirm_payment denied:", error.message);

  // Logged-out direct public URL to payment-receipts MUST fail
  const directRes = await fetch(
    `${url.replace(/\/+$/, "")}/storage/v1/object/public/payment-receipts/orders/BCH-000000/receipt/test.png`
  );
  if (directRes.status === 200) {
    throw new Error("SECURITY FAIL: payment-receipts bucket returned 200");
  }
  console.log("PASS: direct unauthenticated receipt URL denied:", directRes.status);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
