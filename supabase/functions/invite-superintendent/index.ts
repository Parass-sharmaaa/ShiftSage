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
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  console.log('🔍 [invite-superintendent] Function started');
  console.log('🔍 [invite-superintendent] Request method:', req.method);
  console.log('🔍 [invite-superintendent] Request headers:', Object.fromEntries(req.headers.entries()));
  
  if (req.method === "OPTIONS") {
    console.log('🔍 [invite-superintendent] OPTIONS request, returning CORS headers');
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    console.log('🔍 [invite-superintendent] Parsing request body...');
    const { email, employee_id, employee_name, first_name, last_name, department } = await req.json();
    console.log('🔍 [invite-superintendent] Request body parsed:', { email, employee_id, employee_name, first_name, last_name, department });

    if (!email || !employee_name) {
      console.log('❌ [invite-superintendent] Missing required fields:', { email, employee_name });
      return new Response(JSON.stringify({ error: "Missing email or employee_name" }), { status: 400, headers: corsHeaders });
    }

    console.log('🔍 [invite-superintendent] Initializing Supabase clients...');
    console.log('🔍 [invite-superintendent] SUPABASE_URL:', Deno.env.get('SUPABASE_URL') ? 'Set' : 'Missing');
    console.log('🔍 [invite-superintendent] SUPABASE_ANON_KEY:', Deno.env.get('SUPABASE_ANON_KEY') ? 'Set' : 'Missing');
    console.log('🔍 [invite-superintendent] SUPABASE_SERVICE_ROLE_KEY:', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ? 'Set' : 'Missing');
    
    // Initialize regular client for user token validation
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { db: { schema: 'ShiftSage' } }
    );

    // Initialize admin client for all database operations (bypasses RLS)
    const admin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        },
        db: { schema: 'ShiftSage' }
      }
    );
    
    console.log('✅ [invite-superintendent] Supabase clients initialized successfully');

    // Validate JWT
    console.log('🔍 [invite-superintendent] Validating JWT token...');
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.log('❌ [invite-superintendent] Missing Authorization header');
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }
    
    const jwt = authHeader.replace("Bearer ", "");
    console.log('🔍 [invite-superintendent] JWT token extracted (first 20 chars):', jwt.substring(0, 20) + '...');
    
    const { data: { user }, error: userErr } = await supabase.auth.getUser(jwt);
    if (userErr || !user) {
      console.log('❌ [invite-superintendent] JWT validation failed:', userErr);
      return new Response(JSON.stringify({ error: "Invalid token", details: userErr?.message }), { status: 401, headers: corsHeaders });
    }
    
    console.log('✅ [invite-superintendent] JWT validated successfully');
    console.log('🔍 [invite-superintendent] User ID:', user.id);
    console.log('🔍 [invite-superintendent] User email:', user.email);

    // Fetch caller profile
    console.log('🔍 [invite-superintendent] Fetching caller profile from database...');
    console.log('🔍 [invite-superintendent] Querying profiles table with user ID:', user.id);
    console.log('🔍 [invite-superintendent] Using schema: ShiftSage');
    
    const { data: callerProfile, error: profileErr } = await admin
      .from('profiles')
      .select("role, company_id, department")
      .eq("id", user.id)
      .single();

    if (profileErr || !callerProfile) {
      console.log('❌ [invite-superintendent] Profile fetch failed:', profileErr);
      console.log('❌ [invite-superintendent] Profile data:', callerProfile);
      return new Response(JSON.stringify({ error: "Caller profile not found", details: profileErr?.message }), { status: 403, headers: corsHeaders });
    }

    console.log('✅ [invite-superintendent] Caller profile fetched successfully');
    console.log('🔍 [invite-superintendent] Profile data:', callerProfile);

    if (callerProfile.role !== "department_head") {
      console.log('❌ [invite-superintendent] User role check failed. Expected: department_head, Got:', callerProfile.role);
      return new Response(JSON.stringify({ error: "Only Department Heads can invite" }), { status: 403, headers: corsHeaders });
    }
    
    console.log('✅ [invite-superintendent] User role validated: department_head');

    // Resolve department
    console.log('🔍 [invite-superintendent] Resolving department assignment...');
    let deptToAssign: string | null = department ?? null;
    const callerDepts: string[] = Array.isArray(callerProfile.department) ? callerProfile.department : [];
    console.log('🔍 [invite-superintendent] Requested department:', deptToAssign);
    console.log('🔍 [invite-superintendent] Caller departments:', callerDepts);
    
    if (!deptToAssign) {
      if (callerDepts.length === 1) {
        deptToAssign = callerDepts[0];
        console.log('🔍 [invite-superintendent] Using caller\'s single department:', deptToAssign);
      } else {
        console.log('❌ [invite-superintendent] Department required but not specified');
        return new Response(JSON.stringify({ error: "Department required" }), { status: 400, headers: corsHeaders });
      }
    }
    
    console.log('✅ [invite-superintendent] Department resolved:', deptToAssign);

    // Send invite
    console.log('🔍 [invite-superintendent] Sending user invite...');
    console.log('🔍 [invite-superintendent] Invite data:', {
      email,
      role: "superintendent",
      company_id: callerProfile.company_id,
      department: deptToAssign,
      name: employee_name,
      first_name,
      last_name,
      employee_id,
    });
    
    const { data: invite, error: inviteErr } = await admin.auth.admin.inviteUserByEmail(email, {
      data: {
        role: "superintendent",
        company_id: callerProfile.company_id,
        department: deptToAssign,
        name: employee_name,
        first_name,
        last_name,
        employee_id,
      }
    });

    if (inviteErr) {
      console.log('❌ [invite-superintendent] Invite failed:', inviteErr);
      return new Response(JSON.stringify({ error: inviteErr.message }), { status: 500, headers: corsHeaders });
    }

    console.log('✅ [invite-superintendent] Invite sent successfully');
    console.log('🔍 [invite-superintendent] Invite response:', invite);
    console.log('🔍 [invite-superintendent] New user ID:', invite.user?.id);

    return new Response(JSON.stringify({ success: true, user_id: invite.user?.id }), { status: 200, headers: corsHeaders });
  } catch (err) {
    console.log('💥 [invite-superintendent] Unexpected error:', err);
    console.log('💥 [invite-superintendent] Error stack:', err.stack);
    return new Response(JSON.stringify({ error: err.message ?? "Internal server error" }), { status: 500, headers: corsHeaders });
  }
});