
import { OvertimeTrend, OvertimeByDepartment, DashboardStats, ProductivityMetric, CostAnalysisData, AnalyticsSummary, DepartmentComparison, ShiftOvertimeTrend, ResidencyData } from '@/types';

export const getSampleOvertimeTrend = (): OvertimeTrend[] => {
  return [
    { date: '2024-03-01', hours: 45 },
    { date: '2024-03-02', hours: 38 },
    { date: '2024-03-03', hours: 52 },
    { date: '2024-03-04', hours: 30 },
    { date: '2024-03-05', hours: 40 },
    { date: '2024-03-06', hours: 35 },
    { date: '2024-03-07', hours: 48 },
    { date: '2024-03-08', hours: 42 },
    { date: '2024-03-09', hours: 37 },
    { date: '2024-03-10', hours: 51 },
    { date: '2024-03-11', hours: 44 },
    { date: '2024-03-12', hours: 36 },
    { date: '2024-03-13', hours: 39 },
    { date: '2024-03-14', hours: 47 },
  ];
};

export const getSampleOvertimeByDepartment = (): OvertimeByDepartment[] => {
  return [
    { department: 'Production', hours: 156, percentage: 35 },
    { department: 'Logistics', hours: 98, percentage: 22 },
    { department: 'Customer Service', hours: 76, percentage: 17 },
    { department: 'Warehouse', hours: 67, percentage: 15 },
    { department: 'Administration', hours: 49, percentage: 11 },
  ];
};

export const getSampleDashboardStats = (): DashboardStats => {
  return {
    totalRequests: 120,
    pendingRequests: 15,
    approvedRequests: 89,
    rejectedRequests: 16,
    totalHours: 743.5,
    approvedHours: 520.0,
    totalHoursTrend: 8.5,
    approvedHoursTrend: 5.2
  };
};

export const getSampleProductivityMetrics = (): ProductivityMetric[] => {
  return [
    { month: 'Jan', productivityIndex: 0.92, unitsProduced: 12500 },
    { month: 'Feb', productivityIndex: 0.95, unitsProduced: 12800 },
    { month: 'Mar', productivityIndex: 0.93, unitsProduced: 12600 },
    { month: 'Apr', productivityIndex: 0.94, unitsProduced: 12700 },
    { month: 'May', productivityIndex: 0.89, unitsProduced: 12200 },
    { month: 'Jun', productivityIndex: 0.87, unitsProduced: 12000 },
  ];
};

export const getSampleCostAnalysisData = (): CostAnalysisData[] => {
  return [
    { month: 'Jan', actualCost: 56000, budget: 50000 },
    { month: 'Feb', actualCost: 54000, budget: 50000 },
    { month: 'Mar', actualCost: 52000, budget: 50000 },
    { month: 'Apr', actualCost: 48000, budget: 50000 },
    { month: 'May', actualCost: 53000, budget: 50000 },
    { month: 'Jun', actualCost: 55000, budget: 50000 },
  ];
};

export const getSampleDepartmentComparison = (): DepartmentComparison[] => {
  return [
    { department: 'Production', hours: 135, perEmployee: 11.3, color: '#4F46E5' },
    { department: 'Logistics', hours: 95, perEmployee: 9.5, color: '#38BDF8' },
    { department: 'Customer Service', hours: 75, perEmployee: 6.8, color: '#8B5CF6' },
    { department: 'Warehouse', hours: 65, perEmployee: 8.1, color: '#EC4899' },
    { department: 'Administration', hours: 45, perEmployee: 5.6, color: '#F97316' },
    { department: 'Marketing', hours: 40, perEmployee: 5.0, color: '#A3E635' },
  ];
};

export const getSampleShiftOvertimeTrends = (): ShiftOvertimeTrend[] => {
  return [
    { month: 'Jan', morningShift: 120, afternoonShift: 150, nightShift: 180 },
    { month: 'Feb', morningShift: 110, afternoonShift: 140, nightShift: 165 },
    { month: 'Mar', morningShift: 130, afternoonShift: 155, nightShift: 175 },
    { month: 'Apr', morningShift: 125, afternoonShift: 145, nightShift: 170 },
    { month: 'May', morningShift: 140, afternoonShift: 160, nightShift: 190 },
    { month: 'Jun', morningShift: 150, afternoonShift: 170, nightShift: 195 },
  ];
};

export const getSampleResidencyData = (): ResidencyData[] => {
  return [
    { category: 'Resident', value: 70, percentage: 70, color: '#4F46E5' },
    { category: 'Foreigner', value: 30, percentage: 30, color: '#38BDF8' },
  ];
};

export const getSampleAnalyticsSummary = (): AnalyticsSummary => {
  return {
    totalHours: 352.5,
    averageHours: 8.2,
    changePercent: 5.2,
    avgOvertimeHoursPerEmployee: 8.2,
    avgOvertimeHoursTrend: 2.1,
    productivityIndex: 0.87,
    productivityIndexTrend: -3,
    overtimeApprovalRate: 78,
    overtimeApprovalRateTrend: 4
  };
};
