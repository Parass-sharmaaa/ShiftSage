export type UserRole = 'employee' | 'manager' | 'senior_management' | 'administrator' | 'hr' | 'department_head' | 'plant_manager' | 'vp';

export type WorkerType = 'local' | 'foreign';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  shift: string;
  position: string;
  avatar?: string;
  workerType?: WorkerType;
  overtimeHoursRemaining?: number;
}

export type OvertimeStatus = 'pending' | 'approved' | 'rejected' | 'pending_vp_approval';

export interface OvertimeRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  hours: number;
  startTime: string;
  endTime: string;
  justification: string;
  status: OvertimeStatus;
  submittedAt: string;
  updatedAt?: string;
  approverId?: string;
  approverName?: string;
  approverComment?: string;
  dayType?: 'normal' | 'sunday' | 'public_holiday';
  shift?: string;
  submittedById?: string; // The department head who submitted the request
  submittedByName?: string;
  vpApprovalRequired?: boolean;
  vpApprovalReason?: string;
  vpApproverId?: string;
  vpApproverName?: string;
  vpApproverComment?: string;
  workerType?: WorkerType;
}

export interface Department {
  id: string;
  name: string;
  managerId: string;
  budget: number;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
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

export interface OvertimeByDepartment {
  department: string;
  hours: number;
  percentage: number;
}

export interface OvertimeTrend {
  date: string;
  hours: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface EmployeeOvertimeCompliance {
  employeeId: string;
  employeeName: string;
  department: string;
  totalHoursThisMonth: number;
  remainingHours: number; // Before hitting 104 hour limit
  workerType: WorkerType;
  daysOffRemaining: number; // Based on worker type (local: 2, foreign: 1)
}

export interface OvertimeAnalytics {
  dayWiseDistribution: {
    date: string;
    hours: number;
    employeeCount: number;
    dayType: 'normal' | 'sunday' | 'public_holiday';
  }[];
  shiftWiseDistribution: {
    shift: string;
    hours: number;
    employeeCount: number;
  }[];
  publicHolidayOvertime: {
    date: string;
    holiday: string;
    hours: number;
    employeeCount: number;
  }[];
  departmentSummary: {
    department: string;
    totalHours: number;
    employeeCount: number;
  }[];
  employeeSummary: {
    employeeId: string;
    employeeName: string;
    department: string;
    totalHours: number;
    workerType: WorkerType;
  }[];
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
  variance: number;
}

export interface AnalyticsSummary {
  totalOvertimeCost: number;
  totalOvertimeCostTrend: number;
  avgOvertimeHoursPerEmployee: number;
  avgOvertimeHoursTrend: number;
  productivityIndex: number;
  productivityIndexTrend: number;
  overtimeApprovalRate: number;
  overtimeApprovalRateTrend: number;
}

export interface DepartmentComparison {
  department: string;
  hours: number;
  cost: number;
  perEmployee: number;
  color: string;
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
