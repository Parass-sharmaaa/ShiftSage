// @ts-expect-error: Deno Edge Function import, valid in Supabase Edge runtime
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
// @ts-expect-error: Deno Edge Function import, valid in Supabase Edge runtime
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
// @ts-expect-error: Deno Edge Function import for Sentry Deno SDK
import * as Sentry from 'jsr:@sentry/deno@^8.26.0';


interface DailyOvertimeRecord {
  date: string;
  employee_id: string;
  employee_name: string;
  department: string;
  hours: number;
  status: string;
}

serve(async (req: Request) => {
  try {
    if ((Deno.env.get('ENVIRONMENT') ?? 'production') === 'production') {
      const dsn = Deno.env.get('SENTRY_DSN');
      if (dsn) {
        Sentry.init({ dsn, environment: 'production' });
      }
    }
  } catch (_) {}
  try {
    const { company_id, department } = await req.json();
    
    if (!company_id) {
      return new Response(
        JSON.stringify({ error: 'company_id is required' }),
        { headers: { 'Content-Type': 'application/json' }, status: 400 }
      );
    }

// console.log('Edge Function Booted');
// console.log('SUPABASE_URL:', Deno.env.get('SUPABASE_URL') ? '[set]' : '[missing]');
// console.log('SUPABASE_ANON_KEY:', Deno.env.get('SUPABASE_ANON_KEY') ? '[set]' : '[missing]');
    
    // Create a Supabase client with the project URL and anon key
    const supabaseClient = createClient(
      // @ts-expect-error: Deno.env is available in Supabase Edge runtime
      Deno.env.get('SUPABASE_URL') ?? '',
      // @ts-expect-error: Deno.env is available in Supabase Edge runtime
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        db: {
          schema: 'ShiftSage'
        }
      }
    );

    // Build the query to get daily overtime records
    let query = supabaseClient
      .from('overtime_requests')
      .select(`
        id,
        date,
        hours,
        status,
        employee_id,
        employee_name,
        department
      `)
      .eq('company_id', company_id);

    // Add department filter if provided
    if (department) {
      if (Array.isArray(department) && department.length > 0) {
        query = query.in('department', department);
      } else if (typeof department === 'string') {
        query = query.eq('department', department);
      }
      // If department is an empty array or other type, no department filter is applied
    }

    // Execute the query
    const { data, error } = await query;

    if (error) {
      console.error('Error fetching overtime records:', error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { headers: { 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    // Group the data by date
    const dailyRecords: Record<string, DailyOvertimeRecord[]> = {};
    
    data.forEach((record) => {
      const r = record as DailyOvertimeRecord;
      const date = r.date;
      if (!dailyRecords[date]) {
        dailyRecords[date] = [];
      }
      dailyRecords[date].push({
        date: r.date,
        employee_id: r.employee_id,
        employee_name: r.employee_name,
        department: r.department,
        hours: r.hours,
        status: r.status
      });
    });

    return new Response(
      JSON.stringify({ data: dailyRecords }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    try {
      Sentry.captureException(error);
      await Sentry.flush(1000);
    } catch (_) {}
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred' }),
      { headers: { 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
