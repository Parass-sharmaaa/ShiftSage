// @ts-ignore: Deno types
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
// @ts-ignore: JSR import
import { createClient } from 'jsr:@supabase/supabase-js@2';
// @ts-ignore: JSR import for Sentry Deno SDK
import * as Sentry from 'jsr:@sentry/deno@^8.26.0';
import { UserRole } from '../../../src/types/enums';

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

interface AdminPasswordResetRequest {
  userId: string;
  newPassword: string;
}

Deno.serve(async (req) => {
  try {
    // Initialize Sentry once per cold start, only in production
    if ((Deno.env.get('ENVIRONMENT') ?? 'production') === 'production') {
      const dsn = Deno.env.get('SENTRY_DSN');
      if (dsn) {
        Sentry.init({ dsn, environment: 'production' });
      }
    }
  } catch (_) {
    // Never block on Sentry init
  }

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  let requestingUserId = '';
  let targetUserId = '';

  try {
    // Get the authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('Admin password reset failed: No authorization header');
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
      console.error('Admin password reset failed: Missing environment variables');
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

    // Initialize admin client for all database operations (bypasses RLS)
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
      console.error('Admin password reset failed: Invalid token', { userError });
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    requestingUserId = user.id;
    console.log(`Admin password reset: User ${user.email} (${user.id}) requesting password reset`);

    // Get user profile using regular client (since RLS is disabled)
    const { data: userProfile, error: profileError } = await supabase
      .from('profiles')
      .select('role, company_id, email')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('Admin password reset failed: User profile query error', { 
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
      console.error('Admin password reset failed: No user profile data returned', { userId: user.id });
      return new Response(
        JSON.stringify({ error: 'User profile not found' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log(`Admin password reset: User profile found - Role: ${userProfile.role}, Company: ${userProfile.company_id}`);

    // Check if user has admin privileges
    const adminRoles = [UserRole.SUPER_ADMIN, UserRole.APP_OWNER, UserRole.HR, UserRole.PLANT_MANAGER];
    if (!adminRoles.includes(userProfile.role)) {
      console.error('Admin password reset failed: Insufficient privileges', { 
        userRole: userProfile.role,
        userId: user.id 
      });
      return new Response(
        JSON.stringify({ error: 'Insufficient privileges to reset user passwords' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Parse request body
    const { userId, newPassword }: AdminPasswordResetRequest = await req.json();
    targetUserId = userId;

    if (!userId || !newPassword) {
      console.error('Admin password reset failed: Missing parameters', { 
        hasUserId: !!userId,
        hasPassword: !!newPassword 
      });
      return new Response(
        JSON.stringify({ error: 'Missing userId or newPassword' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Match UI validation - require at least 8 characters
    if (newPassword.length < 8) {
      console.error('Admin password reset failed: Password too short', { 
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

    console.log(`Admin password reset: Looking for target user ${userId}`);

    // Get target user profile using regular client (since RLS is disabled)
    const { data: targetUserProfile, error: targetProfileError } = await supabase
      .from('profiles')
      .select('id, email, company_id, role')
      .eq('id', userId)
      .single();

    if (targetProfileError) {
      console.error('Admin password reset failed: Target user query error', { 
        targetProfileError,
        errorCode: targetProfileError.code,
        errorMessage: targetProfileError.message,
        targetUserId: userId 
      });
      return new Response(
        JSON.stringify({ error: 'Target user not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    if (!targetUserProfile) {
      console.error('Admin password reset failed: No target user data returned', { targetUserId: userId });
      return new Response(
        JSON.stringify({ error: 'Target user not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log(`Admin password reset: Target user found - Email: ${targetUserProfile.email}, Company: ${targetUserProfile.company_id}`);

    // Security check: Ensure both users belong to the same company (unless super_admin/app_owner)
    const isSuperUser = [UserRole.SUPER_ADMIN, UserRole.APP_OWNER].includes(userProfile.role);
    if (!isSuperUser && userProfile.company_id !== targetUserProfile.company_id) {
      console.error('Admin password reset failed: Company mismatch', { 
        requestingUserCompany: userProfile.company_id,
        targetUserCompany: targetUserProfile.company_id,
        requestingUserId,
        targetUserId 
      });
      return new Response(
        JSON.stringify({ error: 'Cannot reset password for users outside your company' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log(`Admin password reset: Security checks passed, proceeding with password reset`);

    // Reset the user's password using admin client
    const { error: resetError } = await supabaseAdmin.auth.admin.updateUserById(
      userId,
      { password: newPassword }
    );

    if (resetError) {
      console.error('Admin password reset failed: Supabase auth error', { 
        resetError: resetError.message,
        resetErrorCode: resetError.status,
        targetUserId: userId,
        requestingUserId 
      });
      return new Response(
        JSON.stringify({ error: `Password reset failed: ${resetError.message}` }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Log the successful action for audit purposes
    console.log(`Admin password reset successful: ${userProfile.email} (${userProfile.role}) reset password for user ${targetUserProfile.email} (${targetUserId})`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Password reset successfully' 
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    try {
      Sentry.captureException(error);
      // Attempt to flush quickly; do not block excessively
      await Sentry.flush(1000);
    } catch (_) {
      // ignore
    }
    console.error('Admin password reset exception:', { 
      error: error.message,
      stack: error.stack,
      requestingUserId,
      targetUserId,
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