export interface CompanySettings {
  id: string;
  company_name: string;
  max_overtime_hours: number;
  week_start_day: string;
  created_at: string;
  updated_at: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  created_at?: string;
  updated_at?: string;
}

export type OvertimeStatus = 'pending' | 'pending_vp_approval' | 'approved' | 'rejected';

export type WorkerType = string;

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
  updatedAt?: string;
  submittedById?: string;
  submittedByName?: string;
  approverId?: string;
  approverName?: string;
  approverComment?: string;
  vpApprovalRequired?: boolean;
  shiftId?: string;
}

export type UserRole = 'department_head' | 'plant_manager' | 'hr' | 'super_admin' | 'employee' | 'app_owner';

// Update the User interface to be compatible with UserProfile
export interface User {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department?: string;
  position?: string;
  shift?: string;
  employeeId?: string;
  avatar?: string;
  isActive: boolean;
  created_at?: string;
  updated_at?: string;
  workerType?: string;
  overtimeHours?: number;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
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

export interface ProductivityMetric {
  month: string;
  productivityIndex: number;
  unitsProduced: number;
}

export interface AnalyticsSummary {
  avgOvertimeHoursPerEmployee: number;
  avgOvertimeHoursTrend: number;
  productivityIndex: number;
  productivityIndexTrend: number;
  overtimeApprovalRate: number;
  overtimeApprovalRateTrend: number;
  totalOvertimeCost?: number;
  totalOvertimeCostTrend?: number;
}

export interface DepartmentComparison {
  department: string;
  hours: number;
  perEmployee: number;
  color: string;
  cost?: number;
}

export interface ShiftOvertimeTrend {
  month: string;
  morningShift: number;
  afternoonShift: number;
  nightShift: number;
}

export interface ResidencyData {
  category: string;
  value: number;
  percentage: number;
  color: string;
}

export interface EmployeeOvertimeCompliance {
  employeeId?: string;
  employeeName?: string;
  department?: string;
  compliant?: boolean;
  currentMonthHours?: number;
  monthlyLimit?: number;
  weeklyHours?: number;
  weeklyLimit?: number;
  consecutiveDaysWorked?: number;
  maxConsecutiveDays?: number;
  lastRestDay?: string;
  requiredRestDays?: number;
  totalHoursThisMonth?: number;
  remainingHours?: number;
  workerType?: string;
  daysOffRemaining?: number;
}

export interface OvertimeAnalytics {
  byDepartment?: OvertimeByDepartment[];
  byEmployee?: {
    name: string;
    hours: number;
  }[];
  byMonth?: OvertimeTrend[];
  summary?: {
    averageHoursPerEmployee: number;
    approvalRate: number;
  };
  productivity?: ProductivityMetric[];
  dayWiseDistribution?: any[];
  shiftWiseDistribution?: any[];
  publicHolidayOvertime?: any[];
  departmentSummary?: any[];
  employeeSummary?: any[];
}

export interface CostAnalysisData {
  month: string;
  actualCost: number;
  budget: number;
  variance: number;
}

export interface Company {
  id: string;
  name: string;
  address?: string;
  contact_person: string | null;
  contact_email: string;
  contact_phone?: string | null;
  contact_role?: string;
  domains?: string[];
  created_at?: string;
  is_deleted?: boolean;
}

export interface Department {
  id: string;
  name: string;
  description: string | null;
  company_id: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  department?: string;
  position?: string;
  shift?: string;
  avatar?: string;
  isActive?: boolean;
  created_at?: string;
  updated_at?: string;
  workerType?: string;
  overtimeHours?: number;
}
