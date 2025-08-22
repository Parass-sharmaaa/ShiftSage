// Supabase Edge Function to get overtime summary for all employees in a company/department
// @ts-expect-error: Deno Edge Function import, valid in Supabase Edge runtime
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

// @ts-expect-error: Deno Edge Function import for Sentry Deno SDK
import * as Sentry from 'jsr:@sentry/deno@^8.26.0';

serve(async (req) => {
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
      return new Response(JSON.stringify({ error: 'company_id is required' }), { status: 400 });
    }

    // Compose SQL query
    let sql = `
      SELECT 
        COUNT(*) AS request_count, 
        SUM(hours) AS total_hours, 
        status, 
        DATE_TRUNC('month', date) AS month,
        o.employee_id,
        e.first_name, e.last_name, e.department
      FROM overtime_requests o
      JOIN employees e ON o.employee_id = e.id
      WHERE e.company_id = $1
    `;
    const params: unknown[] = [company_id];
    if (department) {
      sql += ' AND e.department = $2';
      params.push(department);
    }
    sql += `
      GROUP BY status, DATE_TRUNC('month', date), o.employee_id, e.first_name, e.last_name, e.department
      ORDER BY month, status;
    `;

    // @ts-expect-error: Deno.db.queryObject is not typed in the current Deno runtime, but is valid in Supabase Edge Functions
    const { data, error } = await Deno.db.queryObject({ text: sql, args: params });
    if (error) {
      return new Response(JSON.stringify({ error }), { status: 500 });
    }
    return new Response(JSON.stringify({ data }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200
    });
  } catch (err: unknown) {
    try {
      Sentry.captureException(err);
      await Sentry.flush(1000);
    } catch (_) {}
    if (err instanceof Error) {
      return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
    return new Response(JSON.stringify({ error: 'Unknown error' }), { status: 500 });
  }
});
