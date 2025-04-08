
import { OvertimeRequest, User, Shift } from "@/types"

export interface OvertimeContextType {
  overtimeRequests: OvertimeRequest[]
  employees: User[]
  loading: boolean
  error: string | null
  submitOvertimeRequest: (employeeId: string, request: any) => Promise<boolean>
  approveOvertimeRequest: (requestId: string, comment: string) => Promise<boolean>
  rejectOvertimeRequest: (requestId: string, comment: string) => Promise<boolean>
  refreshRequests: () => Promise<void>
  submitDepartmentOvertimeRequest: (departmentId: string, requests: any[]) => Promise<boolean>
  approveOvertimeRequestAsVP: (requestId: string, comment: string) => Promise<boolean>
  uploadWorkerTypeMetadata: (employeeId: string, workerType: string) => Promise<boolean>
  getUserRequests: () => OvertimeRequest[]
  getPendingRequests: () => OvertimeRequest[]
  getDepartmentRequests: () => OvertimeRequest[]
  getOvertimeRequestById: (id: string) => OvertimeRequest | null
  getDashboardStats: () => {
    totalRequests: number
    pendingRequests: number
    approvedRequests: number
    rejectedRequests: number
    totalHours: number
    approvedHours: number
  }
  getOvertimeByDepartment: () => any[]
  getOvertimeTrend: () => any[]
  getProductivityMetrics: () => any[]
  getDepartmentComparison: () => any[]
  getShiftOvertimeTrends: () => any[]
  getResidencyData: () => any[]
  getAnalyticsSummary: () => {
    totalHours: number
    averageHours: number
    changePercent: number
  }
  getEmployeeMonthlyOvertimeHours: () => number
  getDepartmentEmployees: (departmentId: string) => Promise<User[]>
  getAllEmployees: () => Promise<User[]>
  getShifts: () => Shift[]
  checkEmployeeOvertimeEligibility: (employeeId: string, hours: number) => Promise<{ 
    requiresVPApproval: boolean;
    currentMonthlyHours?: number;
    maxAllowedHours?: number;
  }>
  getAllRequests: () => OvertimeRequest[]
  realTimeEnabled: boolean
}
