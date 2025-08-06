export type UserRole = 
  | "employee" 
  | "hr" 
  | "super_admin" 
  | "app_owner" 
  | "department_head" 
  | "plant_manager";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  shift: string;
  status: string;
  residency: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  isActive?: boolean;
  workerType?: string;
  companyId?: string | null; 
  companyName?: string | null;
  employee_id?: string; // Added to match employees table and support dropdown display
}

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
  max_overtime_hours?: number; // Added from company_settings
  maxOvertimeHours?: number; // Camel case alias
  week_start_day?: string; // Added from company_settings
  weekStartDay?: string; // Camel case alias
}

export interface UserProfile extends User {
  name: string;
  firstName: string;
  lastName: string;
  department: string;
  position: string;
  shift: string;
  avatar: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  workerType: string;
  companyId: string | null;
  companyName: string | null;
  companyMaxHours?: number; // Added for TopNavbar usage
}

export interface OvertimeRequest {
  id: string;
  employee_id: string;
  employee_name: string;
  employeeId?: string; // Camel case alias
  employeeName?: string; // Camel case alias
  department: string;
  date: string;
  hours: number;
  start_time: string | null;
  startTime?: string | null; // Camel case alias
  end_time: string | null;
  endTime?: string | null; // Camel case alias
  justification: string; // This is now a UUID reference to overtime_reasons table
  status: string;
  submitted_at: string;
  submittedAt?: string; // Camel case alias
  updated_at: string | null;
  updatedAt?: string | null; // Camel case alias
  approver_id: string | null;
  approverId?: string | null; // Camel case alias
  approver_name: string | null;
  approverName?: string | null; // Camel case alias
  approver_comment: string | null;
  approverComment?: string | null; // Camel case alias
  vp_approval_required: boolean | null;
  vpApprovalRequired?: boolean | null; // Camel case alias
  submittedById?: string; // Additional field used in code
  created_by_id?: string; // Person who created the request
  created_by_name?: string; // Name of the person who created the request
  created_by_role?: string; // Role of the person who created the request
  // Add index signature to make compatible with DataTable
  [key: string]: unknown;
}

export interface OvertimeReason {
  id: string;
  code: string;
  main_title: string;
  reason: string | null;
  date_created?: string;
}

export type OvertimeStatus = "pending" | "approved" | "rejected" | "pending_vp_approval";

// Update Shift interface to include new fields
export interface Shift {
  id: string;
  name: string;
  code?: string | null;
  valid_from?: string | null;
  valid_to?: string | null;
  start_time: string | null;
  startTime: string | null; // Alias for consistency
  end_time: string | null;
  endTime: string | null;  // Alias for consistency
  break_hrs?: number | null;
  applicable_days?: number[] | null;
  is_active?: boolean | null;
  is_del?: boolean | null;
  created_by?: string | null;
  created_at?: string | null;
  updated_by?: string | null;
  updated_at?: string | null;
  company_id?: string | null;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  company_id: string;
  companyId?: string; // Camel case alias
  created_at?: string;
}

export interface CompanySettings {
  id: string;
  company_name: string;
  companyName?: string; // Camel case alias
  week_start_day?: string;
  weekStartDay?: string; // Camel case alias
  max_overtime_hours?: number;
  maxOvertimeHours?: number; // Camel case alias
  created_at?: string;
  updated_at?: string;
}

export interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  totalHours: number;
  approvedHours: number;
  totalHoursTrend?: number;
  approvalRateTrend?: number;
  pendingTrend?: number;
}

export interface OvertimeByDepartment {
  department: string;
  hours: number;
  percentage: number;
}

export interface OvertimeTrend {
  date: string;
  hours: number;
}

export interface ShiftOvertimeTrend {
  month: string;
  morningShift: number;
  afternoonShift: number;
  nightShift: number;
}

export interface ProductivityMetric {
  month: string;
  productivityIndex: number;
  approved: number;
  rejected: number;
  unitsProduced: number;
}

export interface CostAnalysisData {
  month: string;
  actualCost: number;
  budget: number;
}

export interface AnalyticsSummary {
  totalHours: number;
  averageHours: number;
  changePercent: number;
  avgOvertimeHoursPerEmployee: number;
  avgOvertimeHoursTrend: number;
  productivityIndex: number;
  productivityIndexTrend: number;
  overtimeApprovalRate: number;
  overtimeApprovalRateTrend: number;
  approvedRequestsThisMonth: number;
  employeesExceeding104Hours: number;
}

export interface DepartmentComparison {
  department: string;
  hours: number;
  perEmployee: number;
  employeeBreakdown?: Array<{ name: string; hours: number; employee_id?: string }>;
}

export interface ResidencyData {
  category: string;
  value: number;
  percentage: number;
  color: string; // Required property
}

export interface OvertimeAnalytics {
  productivityMetrics: ProductivityMetric[];
  departmentComparison: DepartmentComparison[];
  shiftOvertimeTrends: ShiftOvertimeTrend[];
  residencyData: ResidencyData[];
  analyticsSummary: AnalyticsSummary;
  dayWiseDistribution?: Record<string, unknown>; // Add missing field
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  user_id: string;
  created_at: string;
}
