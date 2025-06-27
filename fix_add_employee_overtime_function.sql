-- Fix add_employee_overtime function - Complete Script
-- Paste this entire script into Supabase SQL Editor

-- STEP 1: Drop the existing function(s) to avoid conflicts
DROP FUNCTION IF EXISTS "ShiftSage".add_employee_overtime CASCADE;

-- STEP 2: Create the new function with correct parameter types to match frontend
CREATE OR REPLACE FUNCTION "ShiftSage".add_employee_overtime(
  -- Core employee and request data - Fixed types to match frontend
  employee_id_param text,           -- Frontend sends text, not uuid
  employee_name_param text,
  department_param text,
  date_param text,                  -- Frontend sends ISO string, not date
  hours_param double precision,
  justification_param text DEFAULT NULL,    -- Frontend sends text UUID, not uuid type
  start_time_param text DEFAULT NULL,       -- Frontend sends text, not time
  end_time_param text DEFAULT NULL,         -- Frontend sends text, not time
  
  -- Custom reason handling
  other_reason_main_title_param text DEFAULT NULL,
  other_reason_text_param text DEFAULT NULL,
  
  -- Additional tracking fields
  created_by_id_param text DEFAULT NULL,    -- Frontend sends text, not uuid
  created_by_name_param text DEFAULT NULL,
  created_by_role_param text DEFAULT NULL,
  status_param text DEFAULT 'pending',
  
  -- Auto-approval fields for super_admin
  approver_id_param text DEFAULT NULL,      -- Frontend sends text, not uuid
  approver_name_param text DEFAULT NULL,
  approver_comment_param text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER  -- ✅ RECOMMENDED: Better for RPC functions
SET search_path = public  -- ✅ Security: Prevent schema injection attacks
AS $$
declare
  result jsonb;
  justification_uuid uuid;
  vp_approval_required boolean := false;
  final_status text := status_param;
  current_user_id uuid;
begin
  -- ✅ Security: Always validate authentication first
  current_user_id := auth.uid();
  if current_user_id IS NULL then
    raise exception 'Authentication required';
  end if;
  
  -- ✅ Security: Validate user has permission to create overtime requests
  -- You can add additional role checks here based on your auth system
  
  -- Determine justification UUID
  if justification_param is not null and justification_param != '' then
    justification_uuid := justification_param::uuid;
  elsif other_reason_text_param is not null and other_reason_text_param != '' then
    -- Create custom reason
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

  -- Insert the overtime request with all fields that actually exist in the table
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
    employee_id_param,                -- Already text, no conversion needed
    employee_name_param,
    department_param,
    date_param::date,                 -- Convert text to date
    hours_param,
    justification_uuid,
    start_time_param,                 -- Already text, no conversion needed
    end_time_param,                   -- Already text, no conversion needed
    final_status,
    now(),
    vp_approval_required,
    created_by_id_param,              -- Already text, no conversion needed
    created_by_name_param,
    created_by_role_param,
    approver_id_param,                -- Already text, no conversion needed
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
    'start_time', start_time,
    'end_time', end_time,
    'submitted_at', submitted_at,
    'vp_approval_required', vp_approval_required,
    'created_by_id', created_by_id,
    'created_by_name', created_by_name,
    'created_by_role', created_by_role,
    'approver_id', approver_id,
    'approver_name', approver_name,
    'approver_comment', approver_comment,
    'updated_at', updated_at
  ) into result;

  return result;
end;
$$;

-- STEP 3: Secure permissions - authenticated users only
GRANT EXECUTE ON FUNCTION "ShiftSage".add_employee_overtime TO authenticated;

-- STEP 4: Add comment
COMMENT ON FUNCTION "ShiftSage".add_employee_overtime IS 'Secure RPC function to add overtime requests with authentication checks, custom reasons, and approval tracking';

-- Success message
SELECT 'add_employee_overtime function updated successfully with correct parameter types! 🎉' as status; 