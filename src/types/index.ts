export interface User {
  id: string;
  email: string;
  role: string;
}

export type UserRole = "employee" | "manager" | "hr" | "super_admin" | "app_owner";

export interface Company {
  id: string;
  name: string;
  contact_person?: string | null;
  contactPerson?: string | null; // For backward compatibility
  contact_email?: string;
  contactEmail?: string; // For backward compatibility
  contact_role?: UserRole | string;
  contactRole?: UserRole | string; // For backward compatibility
  domains?: string[];
  is_deleted?: boolean;
}

export interface OvertimeRequest {
  id: string;
  employee_id: string;
  employee_name: string;
  department: string;
  date: string;
  hours: number;
  start_time: string | null;
  end_time: string | null;
  justification: string;
  status: string;
  submitted_at: string;
  updated_at: string | null;
  approver_id: string | null;
  approver_name: string | null;
  approver_comment: string | null;
  vp_approval_required: boolean | null;
}
