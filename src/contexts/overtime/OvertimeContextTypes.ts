
import { OvertimeRequest, User, Shift } from "@/types"

export interface DashboardStats {
  totalRequests: number
  pendingRequests: number
  approvedRequests: number
  rejectedRequests: number
  totalHours: number
  approvedHours: number
}

export interface AnalyticsSummary {
  totalHours: number
  averageHours: number
  changePercent: number
}

export interface OvertimeContextType {
  overtimeRequests: OvertimeRequest[]
  employees: User[]
  loading: boolean
  error: string | null
  
  // Request management
  submitOvertimeRequest: (employeeId: string, request: any) => Promise<boolean>
  approveOvertimeRequest: (requestId: string, comment: string) => Promise<boolean>
  rejectOvertimeRequest: (requestId: string, comment: string) => Promise<boolean>
  refreshRequests: () => Promise<void>
  
  // Department head operations
  submitDepartmentOvertimeRequest: (employeeId: string, request: any) => Promise<boolean>
  
  // Admin operations
  approveOvertimeRequestAsVP: (requestId: string, comment: string) => Promise<boolean>
  uploadWorkerTypeMetadata: (data: any) => Promise<boolean>
  
  // Data retrieval
  getUserRequests: () => OvertimeRequest[]
  getPendingRequests: () => OvertimeRequest[]
  getDepartmentRequests: () => OvertimeRequest[]
  getOvertimeRequestById: (id: string) => OvertimeRequest | null
  getDashboardStats: () => DashboardStats
  getOvertimeByDepartment: () => any[]
  getOvertimeTrend: () => any[]
  getProductivityMetrics: () => any[]
  getDepartmentComparison: () => any[]
  getShiftOvertimeTrends: () => any[]
  getResidencyData: () => any[]
  getAnalyticsSummary: () => AnalyticsSummary
  getEmployeeMonthlyOvertimeHours: (employeeId: string, month: number, year: number) => number
  
  // Added missing methods
  getDepartmentEmployees: (departmentId: string) => User[]
  getAllEmployees: () => User[]
  getShifts: () => Shift[]
  checkEmployeeOvertimeEligibility: (employeeId: string, hours: number) => { requiresVPApproval: boolean }
  
  // Add the missing getAllRequests method
  getAllRequests: () => OvertimeRequest[]
}
