/**
 * Supabase Edge Function: proof-signed-url
 * Verifies (code, phone) ownership via get_order_by_code_and_phone RPC
 * before issuing a short-lived signed URL from private bucket design-proofs.
 */

export {};

declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Promise<Response> | Response): void;
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !anonKey || !serviceKey) {
    return jsonResponse({ error: "Server configuration missing" }, 500);
  }

  let body: { code?: string; phone?: string; filePath?: string } = {};
  try {
    body = (await req.json()) as {
      code?: string;
      phone?: string;
      filePath?: string;
    };
  } catch {
    return jsonResponse({ error: "Invalid JSON payload" }, 400);
  }

  const code = (body.code ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const filePath = (body.filePath ?? "").trim();

  if (!code || !phone || !filePath) {
    return jsonResponse({ error: "code, phone, and filePath are required" }, 400);
  }

  const verifyRes = await fetch(
    `${supabaseUrl}/rest/v1/rpc/get_order_by_code_and_phone`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: anonKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({ p_code: code, p_phone: phone }),
    }
  );

  if (!verifyRes.ok) {
    return jsonResponse({ error: "Ownership check failed" }, 403);
  }

  const bundle = (await verifyRes.json()) as {
    proofs?: Array<{ file_path?: string }>;
    order?: { design_file_path?: string };
  } | null;

  if (!bundle) {
    return jsonResponse({ error: "Forbidden: invalid code or phone" }, 403);
  }

  const allowedPaths = new Set<string>();
  if (bundle.order?.design_file_path) {
    allowedPaths.add(bundle.order.design_file_path);
  }
  for (const pr of bundle.proofs ?? []) {
    if (pr.file_path) allowedPaths.add(pr.file_path);
  }

  if (!allowedPaths.has(filePath)) {
    return jsonResponse({ error: "Forbidden: file does not belong to order" }, 403);
  }

  const signRes = await fetch(
    `${supabaseUrl}/storage/v1/object/sign/design-proofs/${filePath}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({ expiresIn: 300 }),
    }
  );

  if (!signRes.ok) {
    return jsonResponse({ error: "Failed to generate signed URL" }, 500);
  }

  const signed = (await signRes.json()) as { signedURL?: string };
  return jsonResponse({ signedUrl: signed.signedURL ?? null }, 200);
});
