import { OvertimeRequest, User, Shift, UserProfile } from "@/types"

/**
 * Type for a pending overtime request, including employee, request data, monthly hours, and threshold.
 */
export type PendingRequestType = {
  employeeId: string;
  requestData: unknown;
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
  getPendingRequests: (maxOvertime?: number, useCachedMaxOvertimeForPlantManagers?: boolean) => OvertimeRequest[]
  getDepartmentRequests: () => OvertimeRequest[]
  getDashboardStats: () => unknown
  getAllEmployees: () => Promise<User[]>
  getDepartmentEmployees: (departmentId: string) => Promise<User[]>
  getShifts: () => Shift[]
  getAllRequests: () => OvertimeRequest[]
  refreshRequests: () => Promise<boolean>
  
  // Submission
  submitOvertimeRequest: (employeeId: string, requestData: unknown) => Promise<boolean>
  submitDepartmentOvertimeRequest: (employeeId: string, requests: unknown[]) => Promise<boolean>
  prepareOvertimeRequest: (employeeId: string, requestData: unknown) => Promise<boolean>
  
  // ✅ NEW: Instant state update functions
  addOvertimeRequestToState: (newRequest: OvertimeRequest) => void
  updateOvertimeRequestInState: (updatedRequest: OvertimeRequest) => void
  removeOvertimeRequestFromState: (requestId: string) => void
  // ✅ SIMPLE: Function to increment dashboard total requests count
  incrementTotalRequests: () => void
  
  // Approval
  approveOvertimeRequest: (id: string, approverNotes: string) => Promise<boolean>
  rejectOvertimeRequest: (id: string, approverNotes: string) => Promise<boolean>
  approveOvertimeRequestAsVP: (id: string, approverNotes: string) => Promise<boolean>
  submitPendingRequest: () => Promise<boolean>
  
  // Eligibility & Analytics
  checkEmployeeOvertimeEligibility: (employeeId: string, requestHours: number) => Promise<{ requiresVPApproval: boolean, maxAllowedHours: number }>
  isPendingApproval: boolean
  getEmployeeMonthlyOvertimeHours: (employeeId: string, month: number, year: number) => number
  getAnalyticsSummary: () => unknown
  getOvertimeByDepartment: () => unknown
  getOvertimeTrend: () => unknown
  getProductivityMetrics: () => unknown
  getDepartmentComparison: () => unknown
  getShiftOvertimeTrends: () => unknown
  getResidencyData: () => unknown


  // Other potential stubs/placeholders to review/remove if not implemented
  submitDirectOvertimeHours?: (props: unknown) => Promise<unknown>
  deleteOvertimeRequest?: (id: string) => Promise<void>
  fetchOvertimeApprovals?: (params?: { page?: number; pageSize?: number }) => Promise<unknown>
  fetchPendingApprovals?: (managerId: string) => Promise<unknown[]>
  fetchUserNotifications?: () => Promise<unknown[]>
  markNotificationAsRead?: (id: string) => Promise<void>
  deleteNotification?: (id: string) => Promise<void>
  fetchAnalytics?: (timeframe: string, department?: string) => Promise<unknown[]>
  fetchOvertimeTrends?: (timeframe: string) => Promise<unknown>
  fetchDepartmentComparison?: () => Promise<unknown>
  fetchThresholdAlerts?: () => Promise<unknown>
  fetchEmployeeShifts?: (employeeId: string, startDate: string, endDate: string) => Promise<unknown[]>
}
