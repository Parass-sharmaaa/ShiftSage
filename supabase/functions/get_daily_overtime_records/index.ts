import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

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
    const { company_id, department } = await req.json();
    
    if (!company_id) {
      return new Response(
        JSON.stringify({ error: 'company_id is required' }),
        { headers: { 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // Create a Supabase client with the project URL and anon key
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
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
      query = query.eq('department', department);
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
    
    data.forEach((record: any) => {
      const date = record.date;
      if (!dailyRecords[date]) {
        dailyRecords[date] = [];
      }
      
      dailyRecords[date].push({
        date: record.date,
        employee_id: record.employee_id,
        employee_name: record.employee_name,
        department: record.department,
        hours: record.hours,
        status: record.status
      });
    });

    return new Response(
      JSON.stringify({ data: dailyRecords }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred' }),
      { headers: { 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
