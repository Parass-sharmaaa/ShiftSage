// Supabase Edge Function to get overtime summary for all employees in a company/department
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

serve(async (req) => {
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
    const params: any[] = [company_id];
    if (department) {
      sql += ' AND e.department = $2';
      params.push(department);
    }
    sql += `
      GROUP BY status, DATE_TRUNC('month', date), o.employee_id, e.first_name, e.last_name, e.department
      ORDER BY month, status;
    `;

    // @ts-ignore
    const { data, error } = await Deno.db.queryObject({ text: sql, args: params });
    if (error) {
      return new Response(JSON.stringify({ error }), { status: 500 });
    }
    return new Response(JSON.stringify({ data }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
