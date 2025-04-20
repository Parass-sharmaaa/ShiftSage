import { OvertimeRequest, User, Shift, UserProfile } from "@/types"

/**
 * Type for a pending overtime request, including employee, request data, monthly hours, and threshold.
 */
export type PendingRequestType = {
  employeeId: string;
  requestData: any;
  totalMonthlyHours: number;
  threshold: number;
};

/**
 * Main context interface for overtime management. Provides all state and functions for overtime requests, approvals, analytics, and more.
 */
export interface OvertimeContextType {
  overtimeRequests: OvertimeRequest[]
  employees: User[]
  shifts: Shift[]
  loading: boolean
  error: string | null
  user: UserProfile | null
  
  // Core Data Retrieval
  getOvertimeRequestById: (id: string) => OvertimeRequest | null
  getUserRequests: () => OvertimeRequest[]
  getPendingRequests: () => OvertimeRequest[]
  getDepartmentRequests: () => OvertimeRequest[]
  getDashboardStats: () => any
  getAllEmployees: () => Promise<User[]>
  getDepartmentEmployees: (departmentId: string) => Promise<User[]>
  getShifts: () => Shift[]
  getAllRequests: () => OvertimeRequest[]
  refreshRequests: () => Promise<void>
  
  // Submission
  submitOvertimeRequest: (employeeId: string, requestData: any) => Promise<boolean>
  submitDepartmentOvertimeRequest: (employeeId: string, requests: any[]) => Promise<boolean>
  prepareOvertimeRequest: (employeeId: string, requestData: any) => Promise<boolean>
  
  // Approval
  approveOvertimeRequest: (id: string, approverNotes: string) => Promise<boolean>
  rejectOvertimeRequest: (id: string, approverNotes: string) => Promise<boolean>
  approveOvertimeRequestAsVP: (id: string, approverNotes: string) => Promise<boolean>
  submitPendingRequest: () => Promise<boolean>
  
  // Eligibility & Analytics
  checkEmployeeOvertimeEligibility: (employeeId: string, requestHours: number) => Promise<{ requiresVPApproval: boolean, maxAllowedHours: number }>
  isPendingApproval: boolean
  getEmployeeMonthlyOvertimeHours: (employeeId: string, month: number, year: number) => number
  getAnalyticsSummary: () => any
  getOvertimeByDepartment: () => any
  getOvertimeTrend: () => any
  getProductivityMetrics: () => any
  getDepartmentComparison: () => any
  getShiftOvertimeTrends: () => any
  getResidencyData: () => any

  // Realtime
  realTimeEnabled: boolean
  
  // Other potential stubs/placeholders to review/remove if not implemented
  submitDirectOvertimeHours?: (props: any) => Promise<any>
  deleteOvertimeRequest?: (id: string) => Promise<void>
  fetchOvertimeApprovals?: (params?: { page?: number; pageSize?: number }) => Promise<any>
  fetchPendingApprovals?: (managerId: string) => Promise<any[]>
  fetchUserNotifications?: () => Promise<any[]>
  markNotificationAsRead?: (id: string) => Promise<void>
  deleteNotification?: (id: string) => Promise<void>
  fetchAnalytics?: (timeframe: string, department?: string) => Promise<any[]>
  fetchOvertimeTrends?: (timeframe: string) => Promise<any>
  fetchDepartmentComparison?: () => Promise<any>
  fetchThresholdAlerts?: () => Promise<any>
  fetchEmployeeShifts?: (employeeId: string, startDate: string, endDate: string) => Promise<any[]>
}
