/**
 * Supabase Edge Function: admin-guard
 * Verifies the caller's JWT server-side via Supabase Auth and checks
 * app_metadata.role === 'admin' or public.profiles.role === 'admin'.
 * NEVER inspects user_metadata and NEVER trusts client-sent role flags.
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
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json",
    },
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
    return jsonResponse({ error: "Server auth configuration missing" }, 500);
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return jsonResponse({ error: "Missing bearer token" }, 401);
  }

  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      Authorization: authHeader,
      apikey: anonKey,
    },
  });

  if (!userRes.ok) {
    return jsonResponse({ error: "Invalid or expired session" }, 401);
  }

  const user = (await userRes.json()) as {
    id?: string;
    email?: string;
    app_metadata?: { role?: string };
  };

  if (!user.id) {
    return jsonResponse({ error: "Invalid user payload" }, 401);
  }

  let isAdmin = user.app_metadata?.role === "admin";

  if (!isAdmin) {
    const profileRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role`,
      {
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
        },
      }
    );

    if (profileRes.ok) {
      const rows = (await profileRes.json()) as Array<{ role?: string }>;
      isAdmin = rows[0]?.role === "admin";
    }
  }

  if (!isAdmin) {
    return jsonResponse({ error: "Forbidden: admin role required" }, 403);
  }

  return jsonResponse(
    {
      authorized: true,
      userId: user.id,
      email: user.email ?? null,
    },
    200
  );
});
