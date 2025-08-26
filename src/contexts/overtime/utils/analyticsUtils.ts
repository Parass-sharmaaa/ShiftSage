import { OvertimeAnalytics, ProductivityMetric, AnalyticsSummary, DepartmentComparison, ShiftOvertimeTrend, ResidencyData } from "@/types";
import { ResidencyType } from '@/contexts/employees/EmployeesContext';

// Generate mock analytics data for demo purposes
export function generateMockAnalytics(): OvertimeAnalytics {
  // Mock department comparison data
  const departmentComparison: DepartmentComparison[] = [
    { department: 'Production', hours: 120, perEmployee: 8 },
    { department: 'Engineering', hours: 85, perEmployee: 6 },
    { department: 'Quality Control', hours: 60, perEmployee: 4 },
    { department: 'Maintenance', hours: 45, perEmployee: 3 },
    { department: 'Logistics', hours: 75, perEmployee: 5 },
    { department: 'Administration', hours: 30, perEmployee: 2 }
  ];
  
  // Mock productivity metrics
  const productivityMetrics: ProductivityMetric[] = [
    { month: 'Jan', productivityIndex: 94, unitsProduced: 12500, approved: 15, rejected: 2 },
    { month: 'Feb', productivityIndex: 96, unitsProduced: 13200, approved: 18, rejected: 1 },
    { month: 'Mar', productivityIndex: 92, unitsProduced: 12100, approved: 14, rejected: 3 },
    { month: 'Apr', productivityIndex: 98, unitsProduced: 14000, approved: 20, rejected: 1 },
    { month: 'May', productivityIndex: 95, unitsProduced: 13500, approved: 17, rejected: 2 },
    { month: 'Jun', productivityIndex: 97, unitsProduced: 13800, approved: 19, rejected: 1 }
  ];
  
  // Mock shift overtime trends
  const shiftOvertimeTrends: ShiftOvertimeTrend[] = [
    { month: 'Jan', morningShift: 45, afternoonShift: 60, nightShift: 30 },
    { month: 'Feb', morningShift: 50, afternoonShift: 65, nightShift: 35 },
    { month: 'Mar', morningShift: 55, afternoonShift: 70, nightShift: 40 },
    { month: 'Apr', morningShift: 60, afternoonShift: 75, nightShift: 45 },
    { month: 'May', morningShift: 65, afternoonShift: 80, nightShift: 50 },
    { month: 'Jun', morningShift: 70, afternoonShift: 85, nightShift: 55 }
  ];
  
  // Mock residency data
  const residencyData: ResidencyData[] = [
    { category: ResidencyType.RESIDENT, value: 90, percentage: 66.7, color: '#4CAF50' },
    { category: ResidencyType.NON_RESIDENT, value: 45, percentage: 33.3, color: '#2196F3' }
  ];
  
  // Mock analytics summary
  const analyticsSummary: AnalyticsSummary = {
    totalHours: 412,
    averageHours: 8.24,
    changePercent: 5.2,
    avgOvertimeHoursPerEmployee: 12.5,
    avgOvertimeHoursTrend: 3.4,
    productivityIndex: 95.2,
    productivityIndexTrend: 1.8,
    overtimeApprovalRate: 87.5,
    overtimeApprovalRateTrend: -2.1,
    approvedRequestsThisMonth: 105,
    employeesExceeding104Hours: 3
  };
  
  return {
    productivityMetrics,
    departmentComparison,
    shiftOvertimeTrends,
    residencyData,
    analyticsSummary,
    dayWiseDistribution: {
      monday: 15,
      tuesday: 18,
      wednesday: 22,
      thursday: 19,
      friday: 25,
      saturday: 10,
      sunday: 5
    }
  };
}
