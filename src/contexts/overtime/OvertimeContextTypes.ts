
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
  ResidencyData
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
}
