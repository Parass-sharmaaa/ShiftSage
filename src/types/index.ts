// Import the enums from enums file
import { UserRole as UserRoleEnum, OvertimeStatus as OvertimeStatusEnum } from './enums';

// Keep the type aliases for backward compatibility
export type UserRole = UserRoleEnum;
export type OvertimeStatus = OvertimeStatusEnum;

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
  is_duty_roster?: boolean; // NEW: Duty roster flag
  group_id?: string; // NEW: Group assignment for duty roster employees
  group_name?: string; // NEW: Group name for display
  // Add index signature for DataTable compatibility
  [key: string]: unknown;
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


// Day types for new shift structure  
export type DayNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1=Sun, 2=Mon, ..., 7=Sat
export type DayField = DayNumber | DayNumber[]; // NEW: number or array

// Day time deduction structure aligned with database schema
export interface DayTimeDeduction {
  day: DayField;               // 1-7 or [1-7] (1=Sun … 7=Sat)
  start_time: string;          // "HH:MM" or "HH:MM:SS"
  end_time: string;            // "HH:MM" or "HH:MM:SS"
  break_hrs: number;           // 0.25, 0.5, 1, etc.
}

// Input structure for upsert_shift RPC
export interface UpsertShiftInput {
  p_company_id: string;
  p_name: string;
  p_code: string;
  p_valid_from: string;          // YYYY-MM-DD
  p_day_time_deduction: DayTimeDeduction[];
  p_in_working_hours?: boolean;  // NEW: Overtime hours policy
  p_replaces_id?: string | null;
  p_created_by?: string | null;  // NEW: Audit trail
  p_updated_by?: string | null;  // NEW: Audit trail
}

// Form model for day group UI
export interface DayGroup {
  days: DayNumber[];           // unique within group; groups must not overlap
  start: string;               // "HH:MM"
  end: string;                 // "HH:MM"
  breakHours: { hours: number; minutes: number };
}

// Shift form state
export interface ShiftFormState {
  category: string;
  shiftName: string;
  validFrom: string;
  dayGroups: DayGroup[];
}

// Updated Shift interface to use new day_time_deduction model
export interface Shift {
  id: string;
  name: string;
  code?: string | null;
  valid_from?: string | null;
  valid_to?: string | null;
  day_time_deduction: DayTimeDeduction[];  // NEW: JSON array of day/time blocks
  is_active?: boolean | null;
  is_del?: boolean | null;
  created_by?: string | null;
  created_at?: string | null;
  updated_by?: string | null;
  updated_at?: string | null;
  company_id?: string | null;
  in_working_hours?: boolean;  // NEW: Indicates if OT should be within (true) or outside (false) shift hours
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
  weekOnWeekTrend?: number | null;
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

// Duty Roster Types
export interface DutyRosterGroup {
  id: string;
  group_name: string;
  company_id: string;
  residency_type: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GroupOffDays {
  id: string;
  month_year: string;
  group_id: string;
  off_days: number[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface HolidayOverride {
  id: string;
  group_id: string;
  org_off_day: string;
  off_day_shifted_to: string;
  collision_with: string;
  month_year: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DutyRosterAssignment {
  employee_id: string;
  group_id: string;
  date: string;
  shift_id: string;
  is_working_day: boolean;
  is_off_day: boolean;
}

export interface DutyRosterValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  holidayOverride?: {
    originalDate?: string;
    shiftedDate?: string;
    holidayId?: string;
    holidayName?: string;
  };
}

// NEW: Additional duty roster types for employee management
export interface DutyRosterEmployee {
  id: string;
  name: string;
  email: string;
  employee_id?: string;
  department: string;
  position: string;
  residency: string;
  is_duty_roster: boolean;
  group_id?: string;
  group_name?: string;
  group_residency_type?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface DutyRosterGroupSummary {
  id: string;
  group_name: string;
  residency_type: string;
  employee_count: number;
  created_at: string;
}

export interface DutyRosterEmployeeSummary {
  total_employees: number;
  grouped_employees: number;
  ungrouped_employees: number;
  total_groups: number;
}

export interface DutyRosterAssignmentResult {
  success: boolean;
  employee_id: string;
  employee_name: string;
  group_id?: string;
  group_name?: string;
  message: string;
  error?: string;
}

export interface BulkAssignmentResult {
  total_processed: number;
  successful_assignments: number;
  failed_assignments: number;
  successful_details: DutyRosterAssignmentResult[];
  failed_details: Array<{
    employee_id: string;
    error: string;
  }>;
  message: string;
}
