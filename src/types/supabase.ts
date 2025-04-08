
// Custom type definitions for Supabase tables that aren't in the generated types
export interface EmployeeOvertimeHour {
  id: string;
  employee_id: string;
  date: string;
  hours: number;
  reason?: string;
  status: string;
  approver_id?: string;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface EmployeeShift {
  id: string;
  employee_id: string;
  shift_id: string;
  start_date: string;
  end_date?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  shifts?: {
    id: string;
    name: string;
    start_time: string;
    end_time: string;
  };
}

// Type for mapping database shift to app shift model
export interface ShiftMapping {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}
