
import { OvertimeRequest, OvertimeAnalytics, ProductivityMetric, CostAnalysisData, AnalyticsSummary, DepartmentComparison, ShiftOvertimeTrend, ResidencyData } from "@/types"

export const getProductivityMetrics = (): ProductivityMetric[] => {
  // Mock data for productivity metrics
  return [
    { month: 'Jan', productivityIndex: 0.92, unitsProduced: 12500 },
    { month: 'Feb', productivityIndex: 0.95, unitsProduced: 12800 },
    { month: 'Mar', productivityIndex: 0.93, unitsProduced: 12600 },
    { month: 'Apr', productivityIndex: 0.94, unitsProduced: 12700 },
    { month: 'May', productivityIndex: 0.89, unitsProduced: 12200 },
    { month: 'Jun', productivityIndex: 0.87, unitsProduced: 12000 },
  ]
}

export const getCostAnalysisData = (): CostAnalysisData[] => {
  // Mock data for cost analysis
  return [
    { month: 'Jan', actualCost: 42000, budget: 40000, variance: 5.0 },
    { month: 'Feb', actualCost: 39000, budget: 40000, variance: -2.5 },
    { month: 'Mar', actualCost: 41000, budget: 40000, variance: 2.5 },
    { month: 'Apr', actualCost: 40000, budget: 40000, variance: 0 },
    { month: 'May', actualCost: 44000, budget: 40000, variance: 10.0 },
    { month: 'Jun', actualCost: 45231, budget: 40000, variance: 13.1 },
  ]
}

export const getDepartmentComparison = (): DepartmentComparison[] => {
  // Mock data for department comparison with colors
  return [
    { department: 'Production', hours: 135, cost: 28350, perEmployee: 11.3, color: '#4F46E5' },
    { department: 'Logistics', hours: 95, cost: 19950, perEmployee: 9.5, color: '#38BDF8' },
    { department: 'Customer Service', hours: 75, cost: 15750, perEmployee: 6.8, color: '#8B5CF6' },
    { department: 'Warehouse', hours: 65, cost: 13650, perEmployee: 8.1, color: '#EC4899' },
    { department: 'Administration', hours: 45, cost: 9450, perEmployee: 5.6, color: '#F97316' },
    { department: 'Marketing', hours: 40, cost: 8400, perEmployee: 5.0, color: '#A3E635' },
  ]
}

export const getShiftOvertimeTrends = (): ShiftOvertimeTrend[] => {
  // Mock data for shift overtime trends
  return [
    { month: 'Jan', morningShift: 120, afternoonShift: 150, nightShift: 180 },
    { month: 'Feb', morningShift: 110, afternoonShift: 140, nightShift: 165 },
    { month: 'Mar', morningShift: 130, afternoonShift: 155, nightShift: 175 },
    { month: 'Apr', morningShift: 125, afternoonShift: 145, nightShift: 170 },
    { month: 'May', morningShift: 140, afternoonShift: 160, nightShift: 190 },
    { month: 'Jun', morningShift: 150, afternoonShift: 170, nightShift: 195 },
  ]
}

export const getResidencyData = (): ResidencyData[] => {
  // Mock data for residency analysis
  return [
    { category: 'Resident', value: 70, percentage: 70, color: '#4F46E5' },
    { category: 'Foreigner', value: 30, percentage: 30, color: '#38BDF8' },
  ]
}

export const getAnalyticsSummary = (): AnalyticsSummary => {
  // Mock data for analytics summary
  return {
    totalOvertimeCost: 45231,
    totalOvertimeCostTrend: 19,
    avgOvertimeHoursPerEmployee: 8.2,
    avgOvertimeHoursTrend: 2.1,
    productivityIndex: 0.87,
    productivityIndexTrend: -3,
    overtimeApprovalRate: 78,
    overtimeApprovalRateTrend: 4
  }
}

export const getOvertimeAnalytics = (
  filters?: {
    departmentId?: string, 
    startDate?: string, 
    endDate?: string,
    shift?: string
  }
): OvertimeAnalytics => {
  // Return empty data structure for now, implementation can be expanded later
  return {
    dayWiseDistribution: [],
    shiftWiseDistribution: [],
    publicHolidayOvertime: [],
    departmentSummary: [],
    employeeSummary: []
  }
}
