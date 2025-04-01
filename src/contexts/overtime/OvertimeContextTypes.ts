
import { 
  OvertimeRequest, 
  OvertimeStatus, 
  DashboardStats, 
  OvertimeByDepartment, 
  OvertimeTrend,
  ProductivityMetric,
  CostAnalysisData,
  AnalyticsSummary,
  DepartmentComparison,
  ShiftOvertimeTrend,
  ResidencyData,
  EmployeeOvertimeCompliance,
  OvertimeAnalytics,
  WorkerType,
  User
} from '@/types'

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
  getDashboardStats: () => DashboardStats
  getOvertimeByDepartment: () => OvertimeByDepartment[]
  getOvertimeTrend: () => OvertimeTrend[]
  getProductivityMetrics: () => ProductivityMetric[]
  getCostAnalysisData: () => CostAnalysisData[]
  getAnalyticsSummary: () => AnalyticsSummary
  getDepartmentComparison: () => DepartmentComparison[]
  getShiftOvertimeTrends: () => ShiftOvertimeTrend[]
  getResidencyData: () => ResidencyData[]
  refreshRequests: () => Promise<void>
  
  // New methods for the enhanced overtime approval system
  submitDepartmentOvertimeRequest: (requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>) => Promise<boolean>
  approveOvertimeRequestAsVP: (requestId: string, comment: string) => Promise<boolean>
  getEmployeeOvertimeCompliance: (employeeId: string) => EmployeeOvertimeCompliance
  getDepartmentEmployees: (departmentId: string) => User[]
  getOvertimeAnalytics: (filters?: {
    departmentId?: string, 
    startDate?: string, 
    endDate?: string,
    shift?: string
  }) => OvertimeAnalytics
  checkEmployeeOvertimeEligibility: (employeeId: string, hours: number) => {
    eligible: boolean, 
    reason?: string, 
    requiresVPApproval?: boolean
  }
  uploadWorkerTypeMetadata: (file: File) => Promise<{
    success: boolean, 
    message: string, 
    updatedCount?: number
  }>
}
