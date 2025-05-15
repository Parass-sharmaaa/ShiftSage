import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/auth';
import { OvertimeRequest } from '@/types';
import { useEmployees, useOvertimeRequests } from './useQueryHooks';
import logger from '@/lib/logger';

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
  const department = Array.isArray(user?.department) ? user.department : (typeof user?.department === 'string' && user?.department ? [user.department] : []);
  logger.debug('[useDepartmentData] user:', { user });
  logger.debug('[useDepartmentData] department:', { department });
  
  // Fetch employees for the specific department
  // Only pass a single department string to useEmployees, since employees table expects string
  const departmentString = Array.isArray(department) && department.length > 0 ? department[0] : undefined;
  const { data: employeesData, isLoading: isEmployeesLoading, error: employeesError } = useEmployees({
    department: departmentString,
    pageSize: 100, // Reasonable page size for department employees
  });
  
  // Fetch overtime requests
  const { data: requestsData, isLoading: isRequestsLoading, error: requestsError } = useOvertimeRequests({
    pageSize: 500, // Larger page size for department analytics
  });
  
  const employees = employeesData?.employees || [];
  const allRequests = requestsData?.requests || [];

  // DEBUG: Log loading and error states
  logger.debug('[useDepartmentData] isEmployeesLoading:', { isEmployeesLoading });
  logger.debug('[useDepartmentData] isRequestsLoading:', { isRequestsLoading });
  logger.debug('[useDepartmentData] employeesError:', { employeesError });
  logger.debug('[useDepartmentData] requestsError:', { requestsError });
  logger.debug('[useDepartmentData] employees:', { employees });
  logger.debug('[useDepartmentData] allRequests:', { allRequests });

  // Filter requests by department (using employee lookup if needed)
  return useQuery({
    queryKey: ['departmentData', department, dateRange],
    queryFn: () => {
      logger.debug(`[useDepartmentData] Processing data for department: ${department}`);
      logger.debug('[useDepartmentData] employees in queryFn:', { employees });
      logger.debug('[useDepartmentData] allRequests in queryFn:', { allRequests });

      // Filter requests by department
      // First try direct department field, then lookup via employee
      const departmentRequests = allRequests.filter(req => {
        // If request has department field and it matches any of the user's departments
        const userDepartments = department;
        let reqDepartments: string[] = [];
        if (typeof req === 'object' && req !== null && 'department' in req) {
          const d = (req as { department?: string | string[] }).department;
          if (Array.isArray(d)) reqDepartments = d;
          else if (typeof d === 'string' && d) reqDepartments = [d];
        }
        // If either side is empty, skip
        if (!userDepartments.length || !reqDepartments.length) return false;
        // Check for intersection
        return reqDepartments.some(dep => userDepartments.includes(dep));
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
        let reqDepartment: string[] = [];
        if (typeof req === 'object' && req !== null && 'department' in req) {
          const d = (req as { department?: string | string[] }).department;
          if (Array.isArray(d)) reqDepartment = d;
          else if (typeof d === 'string' && d) reqDepartment = [d];
        } else if (employee && Array.isArray(employee.department)) {
          reqDepartment = employee.department;
        } else if (employee && typeof employee.department === 'string' && employee.department) {
          reqDepartment = [employee.department];
        }
        if (reqDepartment.length === 0 && department.length > 0) reqDepartment = department;
        return {
          ...req,
          department: reqDepartment,
          date: typeof req === 'object' && req !== null && 'date' in req ? (req as { date?: string }).date : req.submittedAt || req.submitted_at || new Date().toISOString()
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
      logger.debug('[useDepartmentData] Final computed departmentData:', { result });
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
