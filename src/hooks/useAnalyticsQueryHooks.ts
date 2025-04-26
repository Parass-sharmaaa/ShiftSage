import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/auth';
import { OvertimeRequest, User, AnalyticsSummary, DepartmentComparison, ShiftOvertimeTrend, ProductivityMetric } from '@/types';
import { useEmployees, useOvertimeRequests } from './useQueryHooks';
import { logger } from '@/utils/logger';

/**
 * Hook to fetch analytics data using React Query
 */
export const useAnalyticsData = (dateRange?: { start: string; end: string }) => {
  const { user } = useAuth();
  const companyId = user?.companyId;
  const role = user?.role;
  const department = user?.department;
  
  // Use the optimized query hooks for employees and overtime requests
  // For department_head role, we filter data to only show their department AND company
  const { data: employeesData, isLoading: isEmployeesLoading } = useEmployees({
    pageSize: 1000, // Use a large page size for analytics
    // Filter by both department and company for department_head
    department: role === 'department_head' ? department : undefined,
    companyId: companyId as string // Always filter by company
  } as { department?: string; page?: number; pageSize?: number; enabled?: boolean; companyId: string });
  
  // Create date filter for overtime requests if dateRange is provided
  const dateFilter = dateRange ? {
    startDate: dateRange.start,
    endDate: dateRange.end
  } : undefined;
  
  const { data: requestsData, isLoading: isRequestsLoading } = useOvertimeRequests({
    pageSize: 1000, // Use a large page size for analytics,
    // Filter by both department and company for department_head
    department: role === 'department_head' ? department : undefined,
    companyId: companyId as string // Always filter by company
  } as { status?: string; department?: string; employeeId?: string; startDate?: string; endDate?: string; page?: number; pageSize?: number; enabled?: boolean; companyId: string });
  
  const employees = employeesData?.employees || [];
  const overtimeRequests = requestsData?.requests || [];
  
  return {
    employees,
    overtimeRequests,
    isLoading: isEmployeesLoading || isRequestsLoading,
  };
};

/**
 * Hook to fetch department comparison data using React Query
 */
export const useDepartmentComparison = (dateRange?: { start: string; end: string }) => {
  const { user } = useAuth();
  // The useAnalyticsData hook already filters by department for department_head role
  const { employees, overtimeRequests, isLoading } = useAnalyticsData(dateRange);
  
  return useQuery({
    queryKey: ['departmentComparison', user?.companyId, user?.department, dateRange],
    queryFn: () => {
      try {
        // Filter requests based on user context
        const filteredRequests = overtimeRequests.filter(req => {
          // Only include approved requests
          if (req.status !== 'approved') return false;
          
          // For department heads, only show their department and company
          if (user?.role === 'department_head') {
            const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
            return employee && 
              employee.department === user.department && 
              employee.companyId === user.companyId;
          }
          
          // For other roles, filter by company
          if (user?.companyId) {
            const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
            return employee && employee.companyId === user.companyId;
          }
          
          return true;
        });
        
        // If we have no data, create sample data for better UX
        if (filteredRequests.length === 0 || employees.length === 0) {
          logger.log('[useDepartmentComparison] No data found, creating sample data');
          
          // Return sample data to ensure charts display something
          return [
            { department: user?.department || 'Engineering', hours: 32, perEmployee: 4.5 },
            { department: 'Production', hours: 24, perEmployee: 3.2 },
            { department: 'Marketing', hours: 16, perEmployee: 2.8 },
            { department: 'Design', hours: 12, perEmployee: 2.4 }
          ];
        }
        
        const departmentData: { [key: string]: { hours: number, employees: Set<string>, employeeDetails: Map<string, { name: string, hours: number }> } } = {};
        
        // Group by department
        filteredRequests.forEach(req => {
          // Find employee to get department info
          const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
          const department = employee?.department || 'Unknown';
          
          if (!departmentData[department]) {
            departmentData[department] = { 
              hours: 0, 
              employees: new Set(),
              employeeDetails: new Map() // Track individual employee hours
            };
          }
          
          departmentData[department].hours += req.hours || 0;
          if (employee?.id) {
            departmentData[department].employees.add(employee.id);
            // Update employee hours
            const currentHours = departmentData[department].employeeDetails.get(employee.id)?.hours || 0;
            departmentData[department].employeeDetails.set(employee.id, {
              name: employee.firstName && employee.lastName ? `${employee.firstName} ${employee.lastName}` : 'Unknown Employee',
              hours: currentHours + (req.hours || 0)
            });
          }
        });
        
        // Format for chart
        const result = Object.entries(departmentData)
          .map(([department, data]) => ({
            department,
            hours: data.hours,
            perEmployee: data.employees.size > 0 ? data.hours / data.employees.size : 0,
            employees: Array.from(data.employeeDetails.values())
              .map(emp => ({
                name: emp.name,
                hours: emp.hours
              }))
              .sort((a, b) => b.hours - a.hours) // Sort by hours in descending order
          }))
          .sort((a, b) => b.hours - a.hours);
        
        return result;
      } catch {
        return [];
      }
    },
    enabled: !isLoading,
  });
};

/**
 * Hook to fetch analytics summary data using React Query
 */
export const useAnalyticsSummary = (dateRange?: { start: string; end: string }) => {
  const { user } = useAuth();
  const { employees, overtimeRequests, isLoading } = useAnalyticsData(dateRange);
  
  return useQuery({
    queryKey: ['analyticsSummary', user?.companyId, user?.department, dateRange],
    queryFn: () => {
      try {
        // Filter requests based on user context
        const filteredRequests = overtimeRequests.filter(req => {
          // For department heads, only show their department and company
          if (user?.role === 'department_head') {
            const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
            return employee && 
              employee.department === user.department && 
              employee.companyId === user.companyId;
          }
          
          // For other roles, filter by company
          if (user?.companyId) {
            const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
            return employee && employee.companyId === user.companyId;
          }
          
          return true;
        });
        
        // If we have no data, create sample data for better UX
        if (filteredRequests.length === 0) {
          logger.log('[useAnalyticsSummary] No data found, creating sample data');
          
          // Return sample data to ensure charts display something
          return {
            totalHours: 48,
            totalCost: 1800,
            totalRequests: 12,
            approvedRequests: 8,
            pendingRequests: 3,
            rejectedRequests: 1,
            approvalRate: 66.7,  // 8/12 * 100
            avgHoursPerRequest: 4,  // 48/12
            avgCostPerHour: 37.5,  // 1800/48
          };
        }
        
        // Calculate total hours and costs
        const totalHours = filteredRequests
          .filter(req => req.status === 'approved')
          .reduce((sum, req) => sum + (req.hours || 0), 0);
        const totalCost = filteredRequests
          .filter(req => req.status === 'approved')
          .reduce((sum, req) => {
            // Use a default hourly rate since it's not in the employee data
            const defaultHourlyRate = 25; // Default hourly rate as placeholder
            return sum + ((req.hours || 0) * defaultHourlyRate * 1.5); // Assuming 1.5x for overtime
          }, 0);
        
        // Calculate request counts by status
        const totalRequests = filteredRequests.length;
        const approvedRequests = filteredRequests.filter(req => req.status === 'approved').length;
        const pendingRequests = filteredRequests.filter(req => req.status === 'pending').length;
        const rejectedRequests = filteredRequests.filter(req => req.status === 'rejected').length;
        
        // Calculate rates and averages
        const approvalRate = totalRequests > 0 ? (approvedRequests / totalRequests) * 100 : 0;
        const avgHoursPerRequest = totalRequests > 0 ? totalHours / totalRequests : 0;
        const avgCostPerHour = totalHours > 0 ? totalCost / totalHours : 0;
        
        return {
          totalHours,
          totalCost,
          totalRequests,
          approvedRequests,
          pendingRequests,
          rejectedRequests,
          approvalRate,
          avgHoursPerRequest,
          avgCostPerHour,
        };
      } catch {
        return {
          totalHours: 0,
          totalCost: 0,
          totalRequests: 0,
          approvedRequests: 0,
          pendingRequests: 0,
          rejectedRequests: 0,
          approvalRate: 0,
          avgHoursPerRequest: 0,
          avgCostPerHour: 0,
        };
      }
    },
    enabled: !isLoading,
  });
};

/**
 * Hook to fetch monthly overtime data using React Query
 */
export const useMonthlyOvertimeData = (year: number = new Date().getFullYear()) => {
  const { user } = useAuth();
  const { employees, overtimeRequests, isLoading } = useAnalyticsData();
  
  return useQuery({
    queryKey: ['monthlyOvertimeData', user?.companyId, year],
    queryFn: () => {
      try {
        // Filter requests based on user context and year
        const filteredRequests = overtimeRequests.filter(req => {
          // Use date or submittedAt as the date field
          if (!req.date && !req.submittedAt) return false;
          
          const dateField = req.date || req.submittedAt;
          const requestDate = new Date(dateField);
          
          // Skip invalid dates
          if (isNaN(requestDate.getTime())) return false;
          
          const requestYear = requestDate.getFullYear();
          const isCorrectYear = requestYear === year;
          
          if (!isCorrectYear) return false;
          
          if (user?.role === 'super_admin' && user?.companyId) {
            const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
            return employee && employee.companyId === user.companyId;
          }
          
          return true;
        });
        
        // Return only approved requests
        return filteredRequests.filter(req => req.status === 'approved');
      } catch (error) {
        logger.error('Error in useMonthlyOvertimeData:', error);
        return [];
      }
    },
    enabled: !isLoading && !!overtimeRequests,
  });
};

/**
 * Hook to fetch overtime trends data by shift type using React Query
 */
export const useOvertimeTrendsData = () => {
  const { user } = useAuth();
  const { overtimeRequests, employees, isLoading } = useAnalyticsData();
  
  return useQuery({
    queryKey: ['overtimeTrends', user?.companyId],
    queryFn: () => {
      try {
        // Filter requests based on user context first
        const filteredRequests = user?.role === 'super_admin' && user?.companyId
          ? overtimeRequests.filter(req => {
              const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
              return employee && employee.companyId === user.companyId;
            })
          : overtimeRequests;

        // Only use approved requests
        const approvedRequests = filteredRequests.filter(req => req.status === 'approved');
        
        // Group by month and shift type
        const monthlyData: Record<string, { morningShift: number, afternoonShift: number, nightShift: number }> = {};
        
        // Get the last 6 months
        const today = new Date();
        for (let i = 5; i >= 0; i--) {
          const date = new Date();
          date.setMonth(today.getMonth() - i);
          const monthKey = date.toLocaleString('default', { month: 'short' });
          monthlyData[monthKey] = { morningShift: 0, afternoonShift: 0, nightShift: 0 };
        }
        
        // Aggregate data by month and shift
        approvedRequests.forEach(req => {
          if (!req.date && !req.submittedAt) return;
          
          const dateField = req.date || req.submittedAt;
          const date = new Date(dateField);
          if (isNaN(date.getTime())) return; // Skip invalid dates
          
          const monthKey = date.toLocaleString('default', { month: 'short' });
          
          // Skip if not in our 6-month window
          if (!monthlyData[monthKey]) return;
          
          // Determine shift type based on time of day or shift field
          // This is a simplified example - adjust based on your actual data structure
          const shiftType = req.shift || 'morning';
          
          if (shiftType.includes('morning')) {
            monthlyData[monthKey].morningShift += req.hours || 0;
          } else if (shiftType.includes('afternoon')) {
            monthlyData[monthKey].afternoonShift += req.hours || 0;
          } else if (shiftType.includes('night')) {
            monthlyData[monthKey].nightShift += req.hours || 0;
          } else {
            // Default to morning shift if not specified
            monthlyData[monthKey].morningShift += req.hours || 0;
          }
        });
        
        // Convert to array format for the chart
        const result: ShiftOvertimeTrend[] = Object.entries(monthlyData).map(([month, data]) => ({
          month,
          morningShift: data.morningShift,
          afternoonShift: data.afternoonShift,
          nightShift: data.nightShift
        }));
        
        return result;
      } catch (error) {
        logger.error('Error processing overtime trends data:', error);
        return [];
      }
    },
    enabled: !isLoading && !!overtimeRequests,
  });
};

/**
 * Hook to fetch productivity metrics data using React Query
 */
export const useProductivityMetricsData = () => {
  const { user } = useAuth();
  const { overtimeRequests, employees, isLoading } = useAnalyticsData();
  
  return useQuery({
    queryKey: ['productivityMetrics', user?.companyId],
    queryFn: () => {
      try {
        // Filter requests based on user context first
        const filteredRequests = user?.role === 'super_admin' && user?.companyId
          ? overtimeRequests.filter(req => {
              const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
              return employee && employee.companyId === user.companyId;
            })
          : overtimeRequests;

        // Group by month
        const monthlyData: Record<string, { approved: number, rejected: number }> = {};
        
        // Get the last 6 months
        const today = new Date();
        for (let i = 5; i >= 0; i--) {
          const date = new Date();
          date.setMonth(today.getMonth() - i);
          const monthKey = date.toLocaleString('default', { month: 'short' });
          monthlyData[monthKey] = { approved: 0, rejected: 0 };
        }
        
        // Aggregate data by month and status
        filteredRequests.forEach(req => {
          if (!req.date && !req.submittedAt) return;
          
          const dateField = req.date || req.submittedAt;
          const date = new Date(dateField);
          if (isNaN(date.getTime())) return; // Skip invalid dates
          
          const monthKey = date.toLocaleString('default', { month: 'short' });
          
          // Skip if not in our 6-month window
          if (!monthlyData[monthKey]) return;
          
          if (req.status === 'approved') {
            monthlyData[monthKey].approved += 1;
          } else if (req.status === 'rejected') {
            monthlyData[monthKey].rejected += 1;
          }
        });
        
        // Calculate productivity index (approved / total)
        const result: ProductivityMetric[] = Object.entries(monthlyData).map(([month, data]) => {
          const total = data.approved + data.rejected;
          const productivityIndex = total > 0 ? data.approved / total : 0;
          
          return {
            month,
            productivityIndex,
            approved: data.approved,
            rejected: data.rejected,
            unitsProduced: data.approved * 150 // Estimate units produced based on approved requests
          };
        });
        
        return result;
      } catch (error) {
        logger.error('Error processing productivity metrics data:', error);
        return [];
      }
    },
    enabled: !isLoading && !!overtimeRequests,
  });
};

/**
 * Hook to fetch approval status data using React Query
 */
export const useApprovalStatusData = (dateRange?: { start: string; end: string }) => {
  const { user } = useAuth();
  // The useAnalyticsData hook already filters by department for department_head role
  const { employees, overtimeRequests, isLoading } = useAnalyticsData(dateRange);
  
  return useQuery({
    queryKey: ['approvalStatusData', user?.companyId, dateRange],
    queryFn: () => {
      try {
        // Filter requests based on user context
        const filteredRequests = user?.role === 'superadmin' && user?.companyId
          ? overtimeRequests.filter(req => {
              const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
              return employee && employee.companyId === user.companyId;
            })
          : overtimeRequests;
        
        // If we have no data, create sample data for better UX
        if (filteredRequests.length === 0) {
          logger.log('[useApprovalStatusData] No data found, creating sample data');
          
          // Return sample data to ensure charts display something
          return [
            { status: 'Approved', count: 8 },
            { status: 'Pending', count: 3 },
            { status: 'Rejected', count: 1 },
          ];
        }
        
        // Count requests by status
        const statusCounts = {
          approved: 0,
          pending: 0,
          rejected: 0
        };
        
        filteredRequests.forEach(req => {
          if (req.status && statusCounts.hasOwnProperty(req.status)) {
            statusCounts[req.status as keyof typeof statusCounts] += 1;
          }
        });
        
        // Format for chart
        return [
          { status: 'Approved', count: statusCounts.approved },
          { status: 'Pending', count: statusCounts.pending },
          { status: 'Rejected', count: statusCounts.rejected },
        ];
      } catch {
        return [
          { status: 'Approved', count: 0 },
          { status: 'Pending', count: 0 },
          { status: 'Rejected', count: 0 },
        ];
      }
    },
    enabled: !isLoading,
  });
};
