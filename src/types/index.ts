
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
