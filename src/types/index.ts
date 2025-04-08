export interface User {
  id: string;
  email: string;
  role: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  department?: string;
  position?: string;
  avatar?: string;
  isActive?: boolean;
  workerType?: string;
  shift?: string; 
  companyId?: string | null; 
  companyName?: string | null;
  residency?: string; // Add residency property to User type
  status?: string;    // Add status property as well for completeness
}

// Update the UserRole type to include all the roles used in the application
export type UserRole = 
  | "employee" 
  | "manager" 
  | "hr" 
  | "super_admin" 
  | "app_owner" 
  | "department_head" 
  | "plant_manager";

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

// Updated UserProfile type for auth context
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
  justification: string;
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
}

// Add OvertimeStatus type
export type OvertimeStatus = "pending" | "approved" | "rejected" | "pending_vp_approval";

// Updated Shift interface that uses snake_case
export interface Shift {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
  startTime?: string; // Camel case alias
  endTime?: string; // Camel case alias
  created_at?: string;
  updated_at?: string;
}

// Updated Department interface
export interface Department {
  id: string;
  name: string;
  description?: string;
  company_id: string;
  companyId?: string; // Camel case alias
  created_at?: string;
}

// Updated CompanySettings interface to extend Company
// Keep this for backward compatibility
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

// Add DashboardStats interface
export interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  totalHours: number;
  approvedHours: number;
  totalHoursTrend?: number;
}

// Add OvertimeByDepartment interface
export interface OvertimeByDepartment {
  department: string;
  hours: number;
  percentage: number;
}

// Add OvertimeTrend interface
export interface OvertimeTrend {
  date: string;
  hours: number;
}

// Add ProductivityMetric interface
export interface ProductivityMetric {
  month: string;
  productivityIndex: number;
  unitsProduced: number;
}

// Add CostAnalysisData interface
export interface CostAnalysisData {
  month: string;
  actualCost: number;
  budget: number;
}

// Updated AnalyticsSummary interface with all required fields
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
}

// Updated DepartmentComparison interface with color property
export interface DepartmentComparison {
  department: string;
  hours: number;
  perEmployee: number;
  color?: string; // Add color property
}

// Add ShiftOvertimeTrend interface
export interface ShiftOvertimeTrend {
  month: string;
  morningShift: number;
  afternoonShift: number;
  nightShift: number;
}

// Updated ResidencyData interface
export interface ResidencyData {
  category: string;
  value: number;
  percentage: number;
  color: string; // Required property
}

// Add OvertimeAnalytics interface with dayWiseDistribution
export interface OvertimeAnalytics {
  productivityMetrics: ProductivityMetric[];
  departmentComparison: DepartmentComparison[];
  shiftOvertimeTrends: ShiftOvertimeTrend[];
  residencyData: ResidencyData[];
  analyticsSummary: AnalyticsSummary;
  dayWiseDistribution?: any; // Add missing field
}

// Add Notification interface
export interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  user_id: string;
  created_at: string;
}
