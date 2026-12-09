/**
 * Live Stage 2 database & storage security probe.
 * Run once real Supabase URL + anon key (+ optional service role key for 2-user test) are set:
 *   node --env-file=.env.local scripts/verify-stage2-live.mjs
 */
import { createClient } from "@supabase/supabase-js";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url.includes("placeholder.supabase.co")) {
    console.log(
      "PENDING: Live Supabase credentials not configured yet. Set real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to run live probes."
    );
    process.exit(0);
  }

  const anonClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Logged-out anon probe on orders (must return [] or error, never rows)
  const { data: ordersData, error: ordersErr } = await anonClient
    .from("orders")
    .select("*");
  if (ordersData && ordersData.length > 0) {
    throw new Error(
      `SECURITY FAIL: anon query to orders returned ${ordersData.length} rows`
    );
  }
  console.log("PASS: anon orders probe blocked/empty:", {
    rows: ordersData?.length ?? 0,
    errorCode: ordersErr?.code ?? null,
  });

  // 2. Starter catalogue products check
  const { data: productsData, error: productsErr } = await anonClient
    .from("products")
    .select("slug, name_en, base_price_egp")
    .order("sort_order", { ascending: true });
  if (productsErr) {
    throw new Error(`Products query failed: ${productsErr.message}`);
  }
  console.log("PASS: published products count =", productsData?.length ?? 0);

  // 3. Private storage bucket direct public URL denial check
  for (const bucket of ["design-proofs", "payment-receipts"]) {
    const testUrl = `${url.replace(/\/+$/, "")}/storage/v1/object/public/${bucket}/orders/BCH-000000/test.png`;
    const res = await fetch(testUrl);
    if (res.status === 200) {
      throw new Error(`SECURITY FAIL: private bucket ${bucket} returned 200`);
    }
    console.log(`PASS: direct unauthenticated URL to ${bucket} denied (${res.status})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
