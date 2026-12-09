/**
 * Live Stage 7 proof / approval gate verification probe.
 * Run once real Supabase URL + anon key + test credentials are configured:
 *   node --env-file=.env.local scripts/verify-stage7-live.mjs
 */
import { createClient } from "@supabase/supabase-js";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url.includes("placeholder.supabase.co")) {
    console.log(
      "PENDING: Live Supabase credentials not configured yet. Set real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to run Stage 7 live probes."
    );
    process.exit(0);
  }

  const anonClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Cross-customer / mismatched (code, phone) proof decision MUST fail
  const { error } = await anonClient.rpc("submit_proof_decision", {
    p_code: "BCH-000000",
    p_phone: "01099999999",
    p_proof_id: "00000000-0000-0000-0000-000000000000",
    p_decision: "approved",
    p_comment: "",
  });

  if (!error) {
    throw new Error("SECURITY FAIL: mismatched phone proof approval succeeded");
  }
  console.log("PASS: mismatched code/phone proof decision rejected:", error.message);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
