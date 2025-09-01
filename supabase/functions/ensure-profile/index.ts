// @ts-ignore
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
// @ts-ignore
import { createClient } from "jsr:@supabase/supabase-js@2";

declare const Deno: {
  env: { get(k: string): string | undefined };
  serve(h: (req: Request) => Promise<Response>): void;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "No authorization header" }), { status: 401, headers: corsHeaders });

    const jwt = authHeader.replace("Bearer ", "");

    // Use admin client, but operate in ShiftSage schema
    const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
      auth: { autoRefreshToken: false, persistSession: false },
      db: { schema: "ShiftSage" },
    });

    const { data: { user }, error: userErr } = await admin.auth.getUser(jwt);
    if (userErr || !user) return new Response(JSON.stringify({ error: "Invalid token" }), { status: 401, headers: corsHeaders });

    // If profile exists, exit
    const { data: existing } = await admin.from("profiles").select("id").eq("id", user.id).maybeSingle();
    if (existing) return new Response(JSON.stringify({ ok: true, message: "Profile already exists" }), { status: 200, headers: corsHeaders });

    const md = user.user_metadata || {};
    const profile = {
      id: user.id,
      email: user.email || "",
      name: md.name || (user.email?.split("@")[0] ?? "User"),
      role: md.role || "superintendent",
      is_active: true,
      company_id: md.company_id ?? null,
      department: Array.isArray(md.department) ? md.department : (md.department ? [String(md.department)] : []),
      first_name: md.first_name ?? null,
      last_name: md.last_name ?? null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { error: insErr } = await admin.from("profiles").insert(profile);
    if (insErr) return new Response(JSON.stringify({ error: insErr.message }), { status: 500, headers: corsHeaders });

    return new Response(JSON.stringify({ ok: true, message: "Profile created" }), { status: 200, headers: corsHeaders });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || "Internal server error" }), { status: 500, headers: corsHeaders });
  }
});