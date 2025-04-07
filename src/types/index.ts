
// Auth types
export type UserRole = 'employee' | 'department_head' | 'hr' | 'plant_manager' | 'super_admin' | 'app_owner';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  position?: string;            // Added for use in overtime components
  firstName?: string;           // Added for compatibility with existing code
  lastName?: string;            // Added for compatibility with existing code
  avatar?: string;              // Added for user display components
  workerType?: string;          // Added for eligibility checks
  shift?: string;               // Added for shift assignments
  isActive?: boolean;           // Added for user status
}

// User profile from Auth Context
export interface UserProfile {
  id: string;
  name?: string;
  email: string;
  role: UserRole;
  department?: string;
  position?: string;
  username?: string;
  avatar?: string;              // Added for profile image display
  firstName?: string;           // Added for compatibility
  lastName?: string;            // Added for compatibility
  shift?: string;               // Added for shift assignments
  isActive?: boolean;           // Added for user status
  createdAt?: string;           // Added for timestamp tracking
  updatedAt?: string;           // Added for timestamp tracking
  workerType?: string;          // Added for eligibility checks
}

// Overtime request status
export type OvertimeStatus = 'pending' | 'approved' | 'rejected' | 'pending_vp_approval';

// Overtime request
export interface OvertimeRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  hours: number;
  startTime?: string;
  endTime?: string;
  justification: string;
  status: OvertimeStatus;
  submittedAt: string;
  updatedAt: string;
  approverId?: string;
  approverName?: string;
  approverComment?: string;
  vpApprovalRequired?: boolean;
  submittedById?: string;
}

// Shift data
export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

// Notification type
export interface Notification {
  id: string;
  title: string;
  message: string;
  created_at: string;
  read: boolean;
}

// Analytics and Dashboard types
export interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  totalHours: number;
  approvedHours: number;
  totalHoursTrend?: number;
  approvedHoursTrend?: number;
}

export interface OvertimeTrend {
  date: string;
  hours: number;
}

export interface OvertimeByDepartment {
  department: string;
  hours: number;
  percentage: number;
}

export interface OvertimeStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  totalHours: number;
  approvedHours: number;
}

export interface Metrics {
  name: string;
  value: number;
}

export interface ProductivityMetric {
  month: string;
  productivityIndex: number;
  unitsProduced: number;
}

export interface CostAnalysisData {
  month: string;
  actualCost: number;
  budget: number;
  variance?: number; // Added missing property
}

export interface AnalyticsSummary {
  totalHours: number;
  averageHours: number;
  changePercent: number;
  avgOvertimeHoursPerEmployee?: number;
  avgOvertimeHoursTrend?: number;
  productivityIndex?: number;
  productivityIndexTrend?: number;
  overtimeApprovalRate?: number;
  overtimeApprovalRateTrend?: number;
}

export interface DepartmentComparison {
  department: string;
  hours: number;
  perEmployee: number;
  color?: string;
  overtimeHours?: number; // Added to match usage in useOvertimeData.ts
}

export interface ShiftOvertimeTrend {
  month: string;
  morningShift: number;
  afternoonShift: number;
  nightShift: number;
}

export interface ShiftTrend {
  shift: string;
  overtimeHours: number;
}

export interface ResidencyData {
  category: string;
  value: number;
  percentage: number;
  color?: string;
  residency?: string; // Added to match usage in useOvertimeData.ts
  overtimeHours?: number; // Added to match usage in useOvertimeData.ts
}

export interface CostAnalysisData {
  month: string;
  actualCost: number;
  budget: number;
  variance?: number; // Added missing property
}

export interface OvertimeAnalytics {
  dayWiseDistribution: any[];
  shiftWiseDistribution: any[];
  publicHolidayOvertime: any[];
  departmentSummary: any[];
  employeeSummary: any[];
}

// Company and Department Types
export interface Company {
  id: string;
  name: string;
  address?: string;
  contactEmail: string;
  contactPerson?: string;
  contactRole?: string;
  contactPhone?: string;
  domains?: string[];
  isDeleted?: boolean;
  createdAt?: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  companyId: string;
}

export interface CompanySettings {
  id: string;
  companyName: string;
  weekStartDay?: string;
  maxOvertimeHours?: number;
  createdAt?: string;
  updatedAt?: string;
}

// Employee Eligibility Check Result
export interface EligibilityCheckResult {
  isEligible: boolean;
  reason?: string;
  requiresVPApproval?: boolean;
  currentMonthlyHours?: number;
  maxAllowedHours?: number;
}
