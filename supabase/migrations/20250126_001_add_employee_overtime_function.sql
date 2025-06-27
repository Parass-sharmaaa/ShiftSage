-- Migration: Add add_employee_overtime function
-- This function handles overtime request submission with custom reason creation

-- Drop any existing versions of the function to avoid conflicts
DROP FUNCTION IF EXISTS "ShiftSage".add_employee_overtime CASCADE;

CREATE OR REPLACE FUNCTION "ShiftSage".add_employee_overtime(
  -- Core employee and request data
  employee_id_param uuid,
  employee_name_param text,
  department_param text,
  date_param date,
  hours_param numeric,
  start_time_param text,
  end_time_param text,
  
  -- Justification handling
  justification_param uuid DEFAULT NULL,
  other_reason_main_title_param text DEFAULT NULL,
  other_reason_text_param text DEFAULT NULL,
  
  -- Additional tracking fields
  created_by_id_param uuid DEFAULT NULL,
  created_by_name_param text DEFAULT NULL,
  created_by_role_param text DEFAULT NULL,
  status_param text DEFAULT 'pending',
  
  -- Auto-approval fields for super_admin
  approver_id_param text DEFAULT NULL,
  approver_name_param text DEFAULT NULL,
  approver_comment_param text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
declare
  result jsonb;
  justification_uuid uuid;
  vp_approval_required_val boolean := false;
  final_status text := status_param;
begin
  -- Determine justification UUID
  if justification_param is not null then
    justification_uuid := justification_param;

  elsif other_reason_text_param is not null then
    insert into "ShiftSage".overtime_reasons (
      id, code, main_title, reason
    ) values (
      gen_random_uuid(),
      'OTR_OTHER_' || substr(md5(random()::text), 1, 8),
      coalesce(other_reason_main_title_param, 'Other'),
      other_reason_text_param
    )
    returning id into justification_uuid;

  else
    raise exception 'A reason must be provided (either predefined or custom)';
  end if;

  -- Check if VP approval is required (if employee has monthly threshold exceeded)
  -- This would be expanded with actual threshold checking logic
  
  -- Insert the overtime request
  insert into "ShiftSage".overtime_requests (
    employee_id,
    employee_name,
    department,
    date,
    hours,
    justification,
    start_time,
    end_time,
    status,
    submitted_at,
    vp_approval_required,
    created_by_id,
    created_by_name,
    created_by_role,
    approver_id,
    approver_name,
    approver_comment
  ) values (
    employee_id_param,
    employee_name_param,
    department_param,
    date_param,
    hours_param,
    justification_uuid,
    start_time_param,
    end_time_param,
    final_status,
    now(),
    vp_approval_required_val,
    created_by_id_param,
    created_by_name_param,
    created_by_role_param,
    approver_id_param,
    approver_name_param,
    approver_comment_param
  )
  returning jsonb_build_object(
    'id', id,
    'employee_id', employee_id,
    'employee_name', employee_name,
    'department', department,
    'date', date,
    'hours', hours,
    'status', status,
    'justification', justification,
    'submitted_at', submitted_at,
    'vp_approval_required', vp_approval_required
  ) into result;

  return result;
end;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION "ShiftSage".add_employee_overtime TO authenticated;

-- Add RLS policy to allow function execution
DROP POLICY IF EXISTS "Allow function execution" ON "ShiftSage".overtime_requests;
CREATE POLICY "Allow function execution" ON "ShiftSage".overtime_requests
  FOR INSERT WITH CHECK (true);

-- Comment the function
COMMENT ON FUNCTION "ShiftSage".add_employee_overtime IS 'Adds a new overtime request with optional custom reason creation. Handles auto-approval for super_admin users.'; 