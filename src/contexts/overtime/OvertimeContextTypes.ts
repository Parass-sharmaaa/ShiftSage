
import { OvertimeRequest, OvertimeStatus, User, OvertimeAnalytics, EmployeeOvertimeCompliance } from '@/types'

export interface OvertimeContextType {
  overtimeRequests: OvertimeRequest[]
  loading: boolean
  error: string | null
  submitOvertimeRequest: (request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>) => Promise<boolean>
  approveOvertimeRequest: (requestId: string, comment: string) => Promise<boolean>
  rejectOvertimeRequest: (requestId: string, comment: string) => Promise<boolean>
  getOvertimeRequestById: (requestId: string) => OvertimeRequest | undefined
  getUserRequests: () => OvertimeRequest[]
  getDepartmentRequests: () => OvertimeRequest[]
  getPendingRequests: () => OvertimeRequest[]
  getDashboardStats: () => {
    totalRequests: number
    pendingRequests: number
    approvedRequests: number
    rejectedRequests: number
    totalHours: number
    approvedHours: number
  }
  getOvertimeByDepartment: () => { department: string, hours: number, percentage: number }[]
  getOvertimeTrend: () => { date: string, hours: number }[]
  getProductivityMetrics: () => { month: string, productivityIndex: number, unitsProduced: number }[]
  getCostAnalysisData: () => { month: string, actualCost: number, budget: number, variance: number }[]
  getAnalyticsSummary: () => {
    totalOvertimeCost: number
    totalOvertimeCostTrend: number
    avgOvertimeHoursPerEmployee: number
    avgOvertimeHoursTrend: number
    productivityIndex: number
    productivityIndexTrend: number
    overtimeApprovalRate: number
    overtimeApprovalRateTrend: number
  }
  getDepartmentComparison: () => {
    department: string
    hours: number
    cost: number
    perEmployee: number
    color: string
  }[]
  getShiftOvertimeTrends: () => {
    month: string
    morningShift: number
    afternoonShift: number
    nightShift: number
  }[]
  getResidencyData: () => {
    category: string
    value: number
    percentage: number
    color: string
  }[]
  refreshRequests: () => Promise<void>
  submitDepartmentOvertimeRequest: (requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>) => Promise<boolean>
  approveOvertimeRequestAsVP: (requestId: string, comment: string) => Promise<boolean>
  getEmployeeOvertimeCompliance: (employeeId: string) => EmployeeOvertimeCompliance
  getDepartmentEmployees: (departmentId: string) => User[]
  getOvertimeAnalytics: (filters?: { departmentId?: string, startDate?: string, endDate?: string, shift?: string }) => OvertimeAnalytics
  checkEmployeeOvertimeEligibility: (employeeId: string, hours: number) => { 
    eligible: boolean
    reason?: string
    requiresVPApproval?: boolean
  }
  uploadWorkerTypeMetadata: (file: File) => Promise<{ success: boolean, message: string, updatedCount?: number }>
}
