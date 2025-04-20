import { OvertimeRequest, AnalyticsSummary, User } from '@/types'

/**
 * Hook to provide analytics functionality for the overtime context
 */
export const useAnalytics = (overtimeRequests: OvertimeRequest[], user: User | null) => {
  /**
   * Get analytics summary data
   */
  const getAnalyticsSummary = (): AnalyticsSummary => {
    try {
      // Check if user has permission to view analytics
      if (
        !user || 
        !['super_admin', 'hr', 'plant_manager', 'department_head'].includes(user.role)
      ) {
        return {
          totalHours: 0,
          averageHours: 0,
          changePercent: 0,
          avgOvertimeHoursPerEmployee: 0,
          avgOvertimeHoursTrend: 0,
          productivityIndex: 0,
          productivityIndexTrend: 0,
          overtimeApprovalRate: 0,
          overtimeApprovalRateTrend: 0
        };
      }
      
      const approvedRequests = overtimeRequests.filter(req => req.status === 'approved');
      const totalHours = approvedRequests.reduce((sum, req) => sum + req.hours, 0);
      const uniqueEmployees = new Set(approvedRequests.map(req => req.employeeId)).size;
      
      return {
        totalHours,
        averageHours: uniqueEmployees > 0 ? totalHours / uniqueEmployees : 0,
        changePercent: 5,
        avgOvertimeHoursPerEmployee: uniqueEmployees > 0 ? totalHours / uniqueEmployees : 0,
        avgOvertimeHoursTrend: 2,
        productivityIndex: 85,
        productivityIndexTrend: 3,
        overtimeApprovalRate: overtimeRequests.length > 0 
          ? (approvedRequests.length / overtimeRequests.length) * 100 
          : 0,
        overtimeApprovalRateTrend: -1
      };
    } catch (error) {
      console.error("Error calculating analytics summary:", error);
      return {
        totalHours: 0,
        averageHours: 0,
        changePercent: 0,
        avgOvertimeHoursPerEmployee: 0,
        avgOvertimeHoursTrend: 0,
        productivityIndex: 0,
        productivityIndexTrend: 0,
        overtimeApprovalRate: 0,
        overtimeApprovalRateTrend: 0
      };
    }
  };

  /**
   * Get an employee's monthly overtime hours
   */
  const getEmployeeMonthlyOvertimeHours = (employeeId?: string, month?: number, year?: number): number => {
    try {
      // If no employeeId is provided, use a hardcoded value for demo purposes
      if (!employeeId) return 24;
      
      const now = new Date();
      const currentMonth = month !== undefined ? month : now.getMonth();
      const currentYear = year !== undefined ? year : now.getFullYear();
      
      const employeeRequests = overtimeRequests.filter(req => 
        req.employeeId === employeeId && 
        req.status === 'approved'
      );
      
      return employeeRequests.reduce((total, req) => {
        if (!req.date) return total;
        
        const reqDate = new Date(req.date);
        if (reqDate.getMonth() === currentMonth && reqDate.getFullYear() === currentYear) {
          return total + req.hours;
        }
        return total;
      }, 0);
    } catch (error) {
      console.error("Error calculating employee monthly overtime hours:", error);
      return 0;
    }
  };
  
  return {
    getAnalyticsSummary,
    getEmployeeMonthlyOvertimeHours
  }
}
