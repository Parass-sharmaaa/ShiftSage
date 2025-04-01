
export type UserRole = 'employee' | 'manager' | 'senior_management' | 'administrator';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  shift: string;
  position: string;
  avatar?: string;
}

export type OvertimeStatus = 'pending' | 'approved' | 'rejected';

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

// New types for enhanced analytics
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
