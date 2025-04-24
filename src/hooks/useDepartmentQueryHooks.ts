import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/auth';
import { OvertimeRequest } from '@/types';
import { useEmployees, useOvertimeRequests } from './useQueryHooks';
import { logger } from '@/utils/logger';

type DateRangeFilter = {
  start: string;
  end: string;
} | undefined;

/**
 * Hook to fetch department-specific data using React Query
 * This provides optimized, cache-aware access to department data
 */
export const useDepartmentData = (dateRange?: DateRangeFilter) => {
  // DEBUG: Log the user object and department
  const { user } = useAuth();
  const department = user?.department;
  logger.log('[useDepartmentData] user:', user);
  logger.log('[useDepartmentData] department:', department);
  
  // Fetch employees for the specific department
  const { data: employeesData, isLoading: isEmployeesLoading, error: employeesError } = useEmployees({
    department,
    pageSize: 100, // Reasonable page size for department employees
  });
  
  // Fetch overtime requests
  const { data: requestsData, isLoading: isRequestsLoading, error: requestsError } = useOvertimeRequests({
    pageSize: 500, // Larger page size for department analytics
  });
  
  const employees = employeesData?.employees || [];
  const allRequests = requestsData?.requests || [];

  // DEBUG: Log loading and error states
  logger.log('[useDepartmentData] isEmployeesLoading:', isEmployeesLoading);
  logger.log('[useDepartmentData] isRequestsLoading:', isRequestsLoading);
  logger.log('[useDepartmentData] employeesError:', employeesError);
  logger.log('[useDepartmentData] requestsError:', requestsError);
  logger.log('[useDepartmentData] employees:', employees);
  logger.log('[useDepartmentData] allRequests:', allRequests);

  // Filter requests by department (using employee lookup if needed)
  return useQuery({
    queryKey: ['departmentData', department, dateRange],
    queryFn: () => {
      logger.log(`[useDepartmentData] Processing data for department: ${department}`);
      logger.log('[useDepartmentData] employees in queryFn:', employees);
      logger.log('[useDepartmentData] allRequests in queryFn:', allRequests);

      // Filter requests by department
      // First try direct department field, then lookup via employee
      const departmentRequests = allRequests.filter(req => {
        // If request has department field and it matches
        if ((req as any).department && (req as any).department === department) {
          return true;
        }
        // Otherwise, find employee and check their department
        const employee = employees.find(emp => 
          emp.id === req.employeeId || emp.id === req.employee_id
        );
        return employee?.department === department;
      });

      // Apply date range filter if provided
      const filteredRequests = dateRange
        ? departmentRequests.filter(req => {
            const requestDate = req.submittedAt || req.submitted_at || '';
            return requestDate >= dateRange.start && requestDate <= dateRange.end;
          })
        : departmentRequests;
      
      // Calculate department metrics
      const approvedRequests = filteredRequests.filter(req => req.status === 'approved');
      const pendingRequests = filteredRequests.filter(req => req.status === 'pending');
      const rejectedRequests = filteredRequests.filter(req => req.status === 'rejected');
      
      const totalHours = approvedRequests.reduce((sum, req) => sum + (req.hours || 0), 0);
      
      // Format requests to ensure they have all required fields
      const formattedRequests = filteredRequests.map(req => {
        // Find employee to get any missing data
        const employee = employees.find(emp => 
          emp.id === req.employeeId || emp.id === req.employee_id
        );
        
        return {
          ...req,
          // Ensure these fields exist for component compatibility
          department: (req as any).department || employee?.department || department || 'Unknown',
          date: (req as any).date || req.submittedAt || req.submitted_at || new Date().toISOString()
        } as OvertimeRequest;
      });
      
      const result = {
        departmentRequests: formattedRequests,
        metrics: {
          totalRequests: filteredRequests.length,
          approvedRequests: approvedRequests.length,
          pendingRequests: pendingRequests.length,
          rejectedRequests: rejectedRequests.length,
          totalHours,
          avgHoursPerRequest: approvedRequests.length > 0 
            ? totalHours / approvedRequests.length 
            : 0
        },
        statusData: [
          { name: 'Approved', value: approvedRequests.length },
          { name: 'Rejected', value: rejectedRequests.length },
          { name: 'Pending', value: pendingRequests.length }
        ]
      };
      logger.log('[useDepartmentData] Final computed departmentData:', result);
      return result;
    },
    enabled: !!department && !isEmployeesLoading && !isRequestsLoading,
    staleTime: 5 * 60 * 1000 // 5 minutes
  });

  // Optionally, expose errors for UI display
  // return { ...queryResult, employeesError, requestsError };
};

/**
 * Hook to fetch department overtime trends using React Query
 */
export const useDepartmentOvertimeTrend = (dateRange?: DateRangeFilter) => {
  const { user } = useAuth();
  const department = user?.department;
  const { data: departmentData } = useDepartmentData(dateRange);
  
  return useQuery({
    queryKey: ['departmentOvertimeTrend', department, dateRange],
    queryFn: () => {
      const requests = departmentData?.departmentRequests || [];
      
      // Group requests by month
      const monthlyData: Record<string, number> = {};
      
      requests.forEach(req => {
        if (req.status !== 'approved') return;
        
        const date = new Date(req.date || req.submittedAt || req.submitted_at || '');
        if (isNaN(date.getTime())) return;
        
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[monthKey] = (monthlyData[monthKey] || 0) + (req.hours || 0);
      });
      
      // Convert to array format for charts
      const trendData = Object.entries(monthlyData)
        .map(([month, hours]) => {
          const [year, monthNum] = month.split('-');
          return {
            date: `${year}-${monthNum}`,
            hours
          };
        })
        .sort((a, b) => a.date.localeCompare(b.date));
      
      return trendData;
    },
    enabled: !!departmentData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to fetch department employee overtime analysis using React Query
 */
export const useDepartmentEmployeeAnalysis = (dateRange?: DateRangeFilter) => {
  const { user } = useAuth();
  const department = user?.department;
  const { data: departmentData } = useDepartmentData(dateRange);
  
  return useQuery({
    queryKey: ['departmentEmployeeAnalysis', department, dateRange],
    queryFn: () => {
      const requests = departmentData?.departmentRequests || [];
      const approvedRequests = requests.filter(req => req.status === 'approved');
      
      // Group by employee
      const employeeData: Record<string, {
        employeeId: string,
        employeeName: string,
        totalHours: number,
        requestCount: number
      }> = {};
      
      approvedRequests.forEach(req => {
        const employeeId = req.employeeId || req.employee_id;
        const employeeName = req.employeeName || req.employee_name || 'Unknown';
        
        if (!employeeId) return;
        
        if (!employeeData[employeeId]) {
          employeeData[employeeId] = {
            employeeId,
            employeeName,
            totalHours: 0,
            requestCount: 0
          };
        }
        
        employeeData[employeeId].totalHours += (req.hours || 0);
        employeeData[employeeId].requestCount += 1;
      });
      
      // Convert to array and sort by hours
      return Object.values(employeeData)
        .sort((a, b) => b.totalHours - a.totalHours);
    },
    enabled: !!departmentData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
