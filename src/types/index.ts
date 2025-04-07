
// Auth types
export type UserRole = 'employee' | 'department_head' | 'hr' | 'plant_manager' | 'super_admin' | 'app_owner';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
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
