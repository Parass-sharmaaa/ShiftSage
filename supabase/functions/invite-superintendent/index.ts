// @ts-ignore: Deno types
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
// @ts-ignore: JSR import
import { createClient } from 'jsr:@supabase/supabase-js@2';

// Deno global declaration for TypeScript
declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Promise<Response>): void;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

Deno.serve(async (req) => {
  console.log("🚀 [invite-superintendent] Function invoked");

  if (req.method === "OPTIONS") {
    console.log("ℹ️ [invite-superintendent] OPTIONS request → returning CORS headers");
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Parse body
    const { email, employee_id, employee_name, first_name, last_name, department } = await req.json();
    console.log("📥 [invite-superintendent] Request body:", { email, employee_id, employee_name, first_name, last_name, department });

    if (!email || !employee_name) {
      console.error("❌ [invite-superintendent] Missing required fields");
      return new Response(JSON.stringify({ error: "Missing email or employee_name" }), { status: 400, headers: corsHeaders });
    }

    // Init clients
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { db: { schema: "ShiftSage" } }
    );
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: { autoRefreshToken: false, persistSession: false },
        db: { schema: "ShiftSage" }
      }
    );

    console.log("✅ [invite-superintendent] Supabase clients initialized");

    // Validate caller JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.error("❌ [invite-superintendent] Missing Authorization header");
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }
    const jwt = authHeader.replace("Bearer ", "");

    const { data: { user }, error: userErr } = await supabase.auth.getUser(jwt);
    if (userErr || !user) {
      console.error("❌ [invite-superintendent] Invalid token", userErr);
      return new Response(JSON.stringify({ error: "Invalid token", details: userErr?.message }), { status: 401, headers: corsHeaders });
    }

    console.log("✅ [invite-superintendent] Caller authenticated:", { userId: user.id, email: user.email });

    // Fetch caller profile (must be Dept Head)
    const { data: callerProfile, error: profileErr } = await admin
      .from("profiles")
      .select("role, company_id, department")
      .eq("id", user.id)
      .single();

    if (profileErr || !callerProfile) {
      console.error("❌ [invite-superintendent] Caller profile not found", profileErr);
      return new Response(JSON.stringify({ error: "Caller profile not found" }), { status: 403, headers: corsHeaders });
    }

    console.log("✅ [invite-superintendent] Caller profile:", callerProfile);

    if (callerProfile.role !== "department_head") {
      console.error("❌ [invite-superintendent] Role mismatch → must be department_head");
      return new Response(JSON.stringify({ error: "Only Department Heads can invite" }), { status: 403, headers: corsHeaders });
    }

    // Resolve department
    let deptToAssign = department ?? null;
    const callerDepts = Array.isArray(callerProfile.department) ? callerProfile.department : [];
    if (!deptToAssign) {
      if (callerDepts.length === 1) {
        deptToAssign = callerDepts[0];
      } else {
        console.error("❌ [invite-superintendent] Department missing and caller has multiple departments");
        return new Response(JSON.stringify({ error: "Department required" }), { status: 400, headers: corsHeaders });
      }
    }
    console.log("✅ [invite-superintendent] Department resolved:", deptToAssign);

    // === Step 1: Send invite ===
    const siteUrl = Deno.env.get("SITE_URL") ?? "http://localhost:8080";
    console.log("🔗 [invite-superintendent] Using redirect URL:", `${siteUrl}/auth/complete-invite`);

    const { data: invite, error: inviteErr } = await admin.auth.admin.inviteUserByEmail(email, {
      data: {
        role: "superintendent",
        company_id: callerProfile.company_id,
        department: [deptToAssign], // 👈 ensure array
        name: employee_name,
        first_name,
        last_name,
        employee_id
      },
      redirectTo: `${siteUrl}/auth/complete-invite`
    });

    if (inviteErr) {
      console.error("❌ [invite-superintendent] Invite failed", inviteErr);
      return new Response(JSON.stringify({ error: inviteErr.message }), { status: 500, headers: corsHeaders });
    }

    const newUserId = invite.user?.id;
    console.log("✅ [invite-superintendent] Invite sent:", { newUserId, email });

    // === Step 2: Insert profile immediately ===
    if (newUserId) {
      const insertPayload = {
        id: newUserId,
        email,
        name: employee_name,
        first_name,
        last_name,
        role: "superintendent",
        is_active: true,
        company_id: callerProfile.company_id,
        department: [deptToAssign], // 👈 array
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      console.log("📤 [invite-superintendent] Inserting profile payload:", insertPayload);

      const { error: insErr } = await admin.from("profiles").upsert(insertPayload, { onConflict: "id" });
      if (insErr) {
        console.error("⚠️ [invite-superintendent] Profile insert failed", insErr);
      } else {
        console.log("✅ [invite-superintendent] Profile inserted/updated successfully");
      }
    }

    return new Response(JSON.stringify({
      success: true,
      user_id: newUserId,
      message: "Invite sent and profile inserted"
    }), { status: 200, headers: corsHeaders });

  } catch (err) {
    console.error("💥 [invite-superintendent] Unexpected error:", err);
    return new Response(JSON.stringify({ error: err.message ?? "Internal server error" }), { status: 500, headers: corsHeaders });
  }
});