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
  console.log('🔍 [ensure-profile] Function started');
  console.log('🔍 [ensure-profile] Request method:', req.method);
  console.log('🔍 [ensure-profile] Request headers:', Object.fromEntries(req.headers.entries()));
  
  if (req.method === "OPTIONS") {
    console.log('🔍 [ensure-profile] OPTIONS request, returning CORS headers');
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    console.log('🔍 [ensure-profile] Initializing Supabase clients...');
    console.log('🔍 [ensure-profile] SUPABASE_URL:', Deno.env.get('SUPABASE_URL') ? 'Set' : 'Missing');
    console.log('🔍 [ensure-profile] SUPABASE_ANON_KEY:', Deno.env.get('SUPABASE_ANON_KEY') ? 'Set' : 'Missing');
    console.log('🔍 [ensure-profile] SUPABASE_SERVICE_ROLE_KEY:', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ? 'Set' : 'Missing');
    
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
    
    console.log('✅ [ensure-profile] Supabase clients initialized successfully');

    // Validate JWT
    console.log('🔍 [ensure-profile] Validating JWT token...');
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.log('❌ [ensure-profile] Missing Authorization header');
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }
    
    const jwt = authHeader.replace("Bearer ", "");
    console.log('🔍 [ensure-profile] JWT token extracted (first 20 chars):', jwt.substring(0, 20) + '...');
    
    const { data: { user }, error: userErr } = await supabase.auth.getUser(jwt);
    if (userErr || !user) {
      console.log('❌ [ensure-profile] JWT validation failed:', userErr);
      return new Response(JSON.stringify({ error: "Invalid token", details: userErr?.message }), { status: 401, headers: corsHeaders });
    }
    
    console.log('✅ [ensure-profile] JWT validated successfully');
    console.log('🔍 [ensure-profile] User ID:', user.id);
    console.log('🔍 [ensure-profile] User email:', user.email);
    console.log('🔍 [ensure-profile] User metadata:', user.user_metadata);

    // Check if profile exists
    console.log('🔍 [ensure-profile] Checking if profile exists in database...');
    console.log('🔍 [ensure-profile] Querying profiles table with user ID:', user.id);
    console.log('🔍 [ensure-profile] Using schema: ShiftSage');
    
    const { data: existing, error: checkError } = await admin
      .from('profiles')
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (checkError) {
      console.log('❌ [ensure-profile] Profile check failed:', checkError);
      return new Response(JSON.stringify({ error: "Database error", details: checkError.message }), { status: 500, headers: corsHeaders });
    }

    if (existing) {
      console.log('✅ [ensure-profile] Profile already exists, returning success');
      return new Response(JSON.stringify({ ok: true, message: "Profile already exists" }), { status: 200, headers: corsHeaders });
    }
    
    console.log('🔍 [ensure-profile] Profile does not exist, creating new profile...');

    // Build insert payload from metadata
    console.log('🔍 [ensure-profile] Building profile insert payload...');
    const md = user.user_metadata ?? {};
    const dept = md.department ? String(md.department) : null;
    const name = (md.name && String(md.name)) || (user.email?.split("@")[0] ?? "User");
    
    console.log('🔍 [ensure-profile] User metadata:', md);
    console.log('🔍 [ensure-profile] Resolved values:', { dept, name });

    const insertPayload: Record<string, unknown> = {
      id: user.id,
      email: user.email,
      name,
      role: md.role ?? "superintendent",
      is_active: true,
      company_id: md.company_id ?? null,
      department: dept ? [dept] : null,
      first_name: md.first_name ?? null,
      last_name: md.last_name ?? null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    console.log('🔍 [ensure-profile] Insert payload:', insertPayload);

    console.log('🔍 [ensure-profile] Inserting profile into database...');
    const { error: insErr } = await admin.from('profiles').insert(insertPayload);
    if (insErr) {
      console.log('❌ [ensure-profile] Profile creation failed:', insErr);
      return new Response(JSON.stringify({ error: insErr.message }), { status: 500, headers: corsHeaders });
    }

    console.log('✅ [ensure-profile] Profile created successfully');
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: corsHeaders });
  } catch (err) {
    console.log('💥 [ensure-profile] Unexpected error:', err);
    console.log('💥 [ensure-profile] Error stack:', err.stack);
    return new Response(JSON.stringify({ error: err.message ?? "Internal server error" }), { status: 500, headers: corsHeaders });
  }
});