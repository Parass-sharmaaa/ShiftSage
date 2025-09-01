// @ts-ignore: Deno types
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
// @ts-ignore: JSR import
import { createClient } from 'jsr:@supabase/supabase-js@2';

// Deno global declaration for TypeScript
declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
  serve(handler: (req: Request) => Promise<Response>): void;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SelfServicePasswordChangeRequest {
  newPassword: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  let requestingUserId = '';

  try {
    // Get the authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('Self-service password change failed: No authorization header');
      return new Response(
        JSON.stringify({ error: 'No authorization header' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Verify environment variables are available
    if (!Deno.env.get('SUPABASE_URL') || !Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || !Deno.env.get('SUPABASE_ANON_KEY')) {
      console.error('Self-service password change failed: Missing environment variables');
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Extract the JWT token from the authorization header
    const jwt = authHeader.replace('Bearer ', '');

    // Initialize regular client for user token validation
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        db: {
          schema: 'ShiftSage'
        }
      }
    );

    // Initialize admin client for password update
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        },
        db: {
          schema: 'ShiftSage'
        }
      }
    );

    // Validate the user's JWT token using regular client
    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);

    if (userError || !user) {
      console.error('Self-service password change failed: Invalid token', { userError });
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    requestingUserId = user.id;
    console.log(`Self-service password change: User ${user.email} (${user.id}) changing their own password`);

    // Get user profile to verify user exists in our system
    const { data: userProfile, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, role, company_id')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('Self-service password change failed: User profile query error', { 
        profileError,
        errorCode: profileError.code,
        errorMessage: profileError.message,
        userId: user.id 
      });
      return new Response(
        JSON.stringify({ error: 'User profile not found' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    if (!userProfile) {
      console.error('Self-service password change failed: No user profile data returned', { userId: user.id });
      return new Response(
        JSON.stringify({ error: 'User profile not found' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log(`Self-service password change: User profile found - Email: ${userProfile.email}, Role: ${userProfile.role}`);

    // Parse request body
    const { newPassword }: SelfServicePasswordChangeRequest = await req.json();

    if (!newPassword) {
      console.error('Self-service password change failed: Missing newPassword parameter');
      return new Response(
        JSON.stringify({ error: 'Missing newPassword parameter' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Match UI validation - require at least 8 characters
    if (newPassword.length < 8) {
      console.error('Self-service password change failed: Password too short', { 
        passwordLength: newPassword.length 
      });
      return new Response(
        JSON.stringify({ error: 'Password must be at least 8 characters long' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log(`Self-service password change: Proceeding with password update for user ${user.id}`);

    // Update the user's password using admin client (user can only change their own password)
    const { error: resetError } = await supabaseAdmin.auth.admin.updateUserById(
      user.id, // Always use the authenticated user's ID (self-service only)
      { password: newPassword }
    );

    if (resetError) {
      console.error('Self-service password change failed: Supabase auth error', { 
        resetError: resetError.message,
        resetErrorCode: resetError.status,
        userId: user.id
      });
      return new Response(
        JSON.stringify({ error: `Password change failed: ${resetError.message}` }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Log the successful action for audit purposes
    console.log(`Self-service password change successful: ${userProfile.email} (${userProfile.role}) changed their own password`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Password changed successfully',
        type: 'self-service'
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Self-service password change exception:', { 
      error: error.message,
      stack: error.stack,
      requestingUserId,
      timestamp: new Date().toISOString()
    });
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
