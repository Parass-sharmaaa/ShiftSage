// @ts-ignore
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
// @ts-ignore
import { createClient } from "jsr:@supabase/supabase-js@2";
import { UserRole } from '../../../src/types/enums';

declare const Deno: {
  env: { get(k: string): string | undefined };
  serve(h: (req: Request) => Promise<Response>): void;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function siteUrlFrom(req: Request) {
  // ✅ Use production URL for magic links
  const envUrl = Deno.env.get("SITE_URL");
  if (envUrl) return envUrl.replace(/\/+$/, "");
  
  // ✅ Use your configured production URL
  return "https://shift.metasage.ai";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { email, employee_name, first_name, last_name, department } = await req.json();

    // Validate required fields
    if (!email || !employee_name) {
      return new Response(JSON.stringify({ error: "Missing email or employee_name" }), {
        status: 400, headers: corsHeaders,
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(JSON.stringify({ error: "Invalid email format" }), {
        status: 400, headers: corsHeaders,
      });
    }

    // Supabase clients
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
        db: { schema: "ShiftSage" },
      }
    );

    // Validate caller session
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: corsHeaders,
      });
    }

    const jwt = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userErr } = await supabase.auth.getUser(jwt);
    if (userErr || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401, headers: corsHeaders,
      });
    }

    // Fetch caller profile
    const { data: caller, error: profErr } = await admin
      .from("profiles")
      .select("role, company_id, department, email")
      .eq("id", user.id)
      .single();

    if (profErr || !caller) {
      return new Response(JSON.stringify({ error: "Caller profile not found" }), {
        status: 403, headers: corsHeaders,
      });
    }

    if (caller.role !== UserRole.DEPARTMENT_HEAD) {
      return new Response(JSON.stringify({ error: "Only Department Heads can invite superintendents" }), {
        status: 403, headers: corsHeaders,
      });
    }

    // Determine department
    let deptToAssign = department ?? null;
    const callerDepts = Array.isArray(caller.department) ? caller.department : [];
    if (!deptToAssign) {
      if (callerDepts.length === 1) deptToAssign = callerDepts[0];
      else {
        return new Response(JSON.stringify({ error: "Department required - caller has multiple departments" }), {
          status: 400, headers: corsHeaders,
        });
      }
    }

    // Validate company_id
    if (!caller.company_id || !/^[0-9a-f-]{36}$/i.test(caller.company_id)) {
      return new Response(JSON.stringify({ error: "Invalid or missing company_id" }), {
        status: 400, headers: corsHeaders,
      });
    }

    const { data: company, error: companyErr } = await admin
      .from("companies")
      .select("id, name")
      .eq("id", caller.company_id)
      .single();

    if (companyErr || !company) {
      return new Response(JSON.stringify({ error: "Company not found in database" }), {
        status: 400, headers: corsHeaders,
      });
    }

    // Check if user already exists
    const { data: existingUser, error: existingUserErr } = await admin.auth.admin.listUsers();
    if (!existingUserErr && existingUser?.users) {
      const userExists = existingUser.users.find((u) => u.email === email);
      if (userExists) {
        return new Response(JSON.stringify({ error: "User with this email already exists", email }), {
          status: 409, headers: corsHeaders,
        });
      }
    }

    // Metadata (strings only, no nulls)
    const inviteMetadata = {
      role: UserRole.SUPERINTENDENT,
      company_id: String(caller.company_id),
      department: String(deptToAssign),
      name: employee_name,
      first_name: first_name || "",
      last_name: last_name || "",
    };

    // ✅ Redirect to the complete-invite page for proper auth flow
    const redirectTo = "https://shift.metasage.ai/auth/complete-invite";

    // Send invitation
    const { data: invite, error: inviteErr } = await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo, data: inviteMetadata,
    });

    // Error handling
    if (inviteErr) {
      let errorMessage = "Failed to send invitation";
      let statusCode = 500;
      if (inviteErr.message) {
        errorMessage = inviteErr.message;
        if (errorMessage.includes("exists")) { statusCode = 409; errorMessage = "User with this email already exists"; }
        else if (errorMessage.includes("invalid")) { statusCode = 400; }
        else if (errorMessage.includes("trigger")) { errorMessage = "Database configuration error - please contact support"; }
      }
      return new Response(JSON.stringify({ error: errorMessage, details: inviteErr.code }), {
        status: statusCode, headers: corsHeaders,
      });
    }

    // Validate success response
    if (!invite?.user?.id) {
      return new Response(JSON.stringify({ error: "Invitation incomplete - no user data returned" }), {
        status: 500, headers: corsHeaders,
      });
    }

    // Verify profile was created (non-blocking)
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const { data: newProfile } = await admin
      .from("profiles")
      .select("id, email, role, department, company_id")
      .eq("id", invite.user.id)
      .single();

    if (!newProfile) console.warn("⚠️ Profile creation verification failed");

    // Success
    return new Response(JSON.stringify({
      success: true,
      user_id: invite.user.id,
      email,
      department: deptToAssign,
      company: company.name,
      message: "Invitation sent successfully"
    }), { status: 200, headers: corsHeaders });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || "Internal server error" }), {
      status: 500, headers: corsHeaders,
    });
  }
});