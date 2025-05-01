import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import logger from '@/lib/logger';

/**
 * Hook for fetching daily overtime records using the get_daily_overtime_records edge function
 * This hook properly caches the data for efficient access across the app
 */
/**
 * Hook for fetching daily overtime records
 * Now uses the UUID relationship between employees and overtime_requests
 */
export function useDailyOvertimeRecords({
  companyId,
  department,
  enabled = true,
}: {
  companyId: string;
  department?: string;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: ['daily_overtime_records', companyId, department],
    queryFn: async () => {
      logger.info(`[useDailyOvertimeRecords] Fetching records for company ${companyId}${department ? `, department: ${department}` : ''}`);
      
      if (!companyId) {
        throw new Error('Company ID is required');
      }
      
      try {
        // Now we can use a more efficient join query with the new UUID relationship
        logger.debug('Fetching overtime records with employee join');
        
        // Build query to get overtime records with employee details
        let query = supabase
          .from('overtime_requests')
          .select(`
            id, 
            date, 
            hours, 
            status, 
            employee_id,
            approver_name,
            created_by_name,
            submitted_at,
            employees!overtime_requests_employee_id_fkey(
              id,
              first_name,
              last_name,
              department,
              company_id
            )
          `)
          .eq('employees.company_id', companyId);
        
        // Add department filter if provided
        if (department) {
          query = query.eq('employees.department', department);
        }
        
        // Filter to only approved records
        query = query.eq('status', 'approved');
        
        const { data: overtimeData, error: overtimeError } = await query;
        
        if (overtimeError) {
          logger.error('Error fetching overtime records:', { error: overtimeError });
          throw new Error(`Failed to fetch overtime records: ${overtimeError.message}`);
        }
        
        if (!overtimeData || overtimeData.length === 0) {
          logger.debug('No overtime records found for company:', { companyId });
          return { data: {} };
        }
        
        logger.info(`Found ${overtimeData.length} overtime records for company ${companyId}`);
        
        // Group the data by date
        const dailyRecords = {};
        
        overtimeData.forEach((record) => {
          const date = record.date;
          if (!dailyRecords[date]) {
            dailyRecords[date] = [];
          }
          
          // Get employee details from the joined data
          // Handle the nested employee data with proper typing
          const employeeData = record.employees;
          let firstName = '';
          let lastName = '';
          let department = 'Unknown';
          
          // Safely access the employee data
          if (employeeData && typeof employeeData === 'object') {
            // It could be an array or a single object, handle both cases
            if (Array.isArray(employeeData)) {
              // If it's an array, take the first item
              const emp = employeeData[0];
              firstName = emp?.first_name || '';
              lastName = emp?.last_name || '';
              department = emp?.department || 'Unknown';
            } else {
              // If it's a single object
              firstName = (employeeData as Record<string, unknown>).first_name as string || '';
              lastName = (employeeData as Record<string, unknown>).last_name as string || '';
              department = (employeeData as Record<string, unknown>).department as string || 'Unknown';
            }
          }
          
          const employeeName = `${firstName} ${lastName}`.trim() || 'Unknown';
          
          dailyRecords[date].push({
            date: record.date,
            employee_id: record.employee_id,
            employee_name: employeeName,
            department: department,
            hours: record.hours || 0,
            status: record.status || 'pending',
            approver_name: record.approver_name || '',
            created_by_name: record.created_by_name || '',
            submitted_at: record.submitted_at || null
          });
        });
        
        return { data: dailyRecords };
      } catch (error) {
        logger.error('[useDailyOvertimeRecords] Error:', error);
        throw error;
      }
    },
    enabled: enabled && !!companyId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

/**
 * Hook for fetching employees from the database
 * Supports pagination and filtering by department
 */
export function useEmployees({
  department,
  page = 0,
  pageSize = 10,
  enabled = true,
}: {
  department?: string;
  page?: number;
  pageSize?: number;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: ['employees', department, page, pageSize],
    queryFn: async () => {
      logger.info(`[useEmployees] Fetching employees with department=${department}, page=${page}, pageSize=${pageSize}`);
      
      try {
        let query = supabase
          .from('employees')
          .select('*');
        
        // Apply department filter if provided
        if (department) {
          query = query.eq('department', department);
        }
        
        // Apply pagination
        const from = page * pageSize;
        const to = from + pageSize - 1;
        query = query.range(from, to);
        
        const { data, error, count } = await query;
        
        if (error) {
          throw new Error(`Failed to fetch employees: ${error.message}`);
        }
        
        // Transform the data to match the User type
        const employees = data.map(emp => ({
          id: emp.id,
          email: emp.email || '',
          role: emp.role || 'employee',
          firstName: emp.first_name || '',
          lastName: emp.last_name || '',
          department: emp.department || '',
          position: emp.position || '',
          companyId: emp.company_id,
        }));
        
        return {
          employees,
          totalCount: count || 0,
          page,
          pageSize,
          totalPages: count ? Math.ceil(count / pageSize) : 0
        };
      } catch (error) {
        logger.error('[useEmployees] Error:', error);
        throw error;
      }
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

/**
 * Hook for fetching overtime requests
 * Used by analytics and department dashboards
 */
/**
 * Hook for infinite loading of employees
 * Used by the EmployeesContext for efficient pagination
 */
export function useInfiniteEmployees({
  department,
  pageSize = 50,
  enabled = true,
}: {
  department?: string;
  pageSize?: number;
  enabled?: boolean;
}) {
  // Define the return type for the query function for better type safety
  type EmployeesPage = {
    employees: Array<{
      id: string;
      email: string;
      role: string;
      firstName: string;
      lastName: string;
      name: string;
      department: string;
      position: string;
      companyId: string;
    }>;
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };

  return useInfiniteQuery<EmployeesPage, Error>({
    queryKey: ['employees_infinite', department, pageSize],
    queryFn: async ({ pageParam }) => {
      logger.error(`[useInfiniteEmployees] Fetching employees page ${pageParam} with pageSize=${pageSize}`);
      
      try {
        let query = supabase
          .from('employees')
          .select('*', { count: 'exact' });
        
        // Apply department filter if provided
        if (department) {
          query = query.eq('department', department);
        }
        
        // Apply pagination
        const from = Number(pageParam) * pageSize;
        const to = from + pageSize - 1;
        query = query.range(from, to);
        
        const { data, error, count } = await query;
        
        if (error) {
          throw new Error(`Failed to fetch employees: ${error.message}`);
        }
        
        // Transform the data to match the User type
        const employees = data.map(emp => ({
          id: emp.id,
          email: emp.email || '',
          role: emp.role || 'employee',
          firstName: emp.first_name || '',
          lastName: emp.last_name || '',
          name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
          department: emp.department || '',
          position: emp.position || '',
          companyId: emp.company_id,
        }));
        
        return {
          employees,
          totalCount: count || 0,
          page: Number(pageParam),
          pageSize,
          totalPages: count ? Math.ceil(count / pageSize) : 0
        };
      } catch (error) {
        logger.error('[useInfiniteEmployees] Error:', error);
        throw error;
      }
    },
    initialPageParam: 0, // Required in React Query v5
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.page + 1;
      return nextPage < lastPage.totalPages ? nextPage : undefined;
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

export function useOvertimeRequests({
  status,
  department,
  employeeId,
  startDate,
  endDate,
  page = 0,
  pageSize = 10,
  enabled = true,
}: {
  status?: string;
  department?: string;
  employeeId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: ['overtime_requests', status, department, employeeId, startDate, endDate, page, pageSize],
    queryFn: async () => {
      logger.error(`[useOvertimeRequests] Fetching overtime requests with filters`);
      
      try {
        // Start building the query with a join to get employee details
        let query = supabase
          .from('overtime_requests')
          .select(`
            *,
            employees:employee_id (
              id, first_name, last_name, department, company_id
            )
          `);
        
        // Apply filters
        if (status) {
          query = query.eq('status', status);
        }
        
        if (employeeId) {
          query = query.eq('employee_id', employeeId);
        }
        
        if (department) {
          // Filter by department through the employees table
          query = query.eq('employees.department', department);
        }
        
        if (startDate) {
          query = query.gte('date', startDate);
        }
        
        if (endDate) {
          query = query.lte('date', endDate);
        }
        
        // Apply pagination
        const from = page * pageSize;
        const to = from + pageSize - 1;
        query = query.range(from, to);
        
        // Order by date descending (newest first)
        query = query.order('date', { ascending: false });
        
        const { data, error, count } = await query;
        
        if (error) {
          throw new Error(`Failed to fetch overtime requests: ${error.message}`);
        }
        
        return {
          requests: data || [],
          totalCount: count || 0,
          page,
          pageSize,
          totalPages: count ? Math.ceil(count / pageSize) : 0
        };
      } catch (error) {
        logger.error('[useOvertimeRequests] Error:', error);
        throw error;
      }
    },
    enabled,
    staleTime: 30 * 1000, // Consider data stale after 30 seconds
    refetchOnMount: 'always', // Always refetch when mounted
    refetchOnWindowFocus: true, // Refetch when window gains focus
    retry: 2 // Retry failed requests twice
  });
}
