import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { User, OvertimeRequest } from '@/types';
import { EmployeeStatus } from '@/contexts/employees/EmployeesContext';
// Logger import removed as it's not being used;

/**
 * Hook for overtime data retrieval functionality
 */
export const useDataRetrieval = (
  user: { id: string; name?: string; role?: string; department?: string[] } | null,
  overtimeRequests: OvertimeRequest[],
) => {  
  const getOvertimeRequestById = (id: string) => {
    return overtimeRequests.find(request => request.id === id) || null;
  };
  
  const getUserRequests = () => {
    if (!user || !user.id) {
      return [];
    }
    const userRole = user.role?.toLowerCase();
    // For department_head and plant_manager, show all requests created by their role
    if (userRole === 'department_head' || userRole === 'plant_manager') {
      return overtimeRequests.filter(request =>
        (request.created_by_role?.toLowerCase() === userRole) ||
        request.employee_id === user.id ||
        request.employeeId === user.id ||
        request.submittedById === user.id
      );
    }
    // Default: only requests where the user is the creator
    return overtimeRequests.filter(request =>
      request.employee_id === user.id ||
      request.employeeId === user.id ||
      request.submittedById === user.id
    );
  };
  
  const getPendingRequests = (maxOvertime?: number) => {
    if (!user) return [];

    if (user?.role === 'super_admin') {
      // Super admin should see ALL pending requests regardless of who created them
      return overtimeRequests.filter(request =>
        request.status === 'pending' || request.status === 'pending_vp_approval'
      );
    }

    if (user?.role === 'plant_manager') {
      // Plant manager can only approve requests where the employee is below the threshold for the month
      // maxOvertime is provided from context/cache, fallback to 104 if not present
      const threshold = typeof maxOvertime === 'number' ? maxOvertime : 104;
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      return overtimeRequests.filter(request => {
        if (request.status?.toLowerCase() !== 'pending' || request.vpApprovalRequired) return false;
        // Calculate this employee's approved hours for the current month
        const empApprovedHours = overtimeRequests.filter(r =>
          r.employee_id === request.employee_id &&
          r.status === 'approved' &&
          (() => {
            const d = new Date(r.date);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
          })()
        ).reduce((sum, r) => sum + (r.hours || 0), 0);
        return empApprovedHours < threshold;
      });
    }

    if (user?.role === 'department_head') {
      // Department head sees pending requests from any of their departments
      return overtimeRequests.filter(request =>
        request.status?.toLowerCase() === 'pending' &&
        user.department?.includes(request.department) // request.department is string
      );
    }

    return [];
  };
  
  const getDepartmentRequests = () => {
    if (!user || !user.department || user.department.length === 0) return [];
    // Include all requests from any of the user's departments, regardless of status or threshold
    return overtimeRequests.filter(request => 
      user.department?.includes(request.department) // request.department is string
    );
  };
  
  const getDashboardStats = () => {
    if (!user) {
      return null;
    }

    // Always calculate stats for current month, regardless of filters
    const today = new Date();
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const currentMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);
    
    // Filter requests for current month only
    const currentMonthRequests = overtimeRequests.filter(req => {
      if (!req.date) return false;
      const reqDate = new Date(req.date);
      return reqDate >= currentMonthStart && reqDate <= currentMonthEnd;
    });

    // Determine which requests to show based on role
    let relevantRequests = currentMonthRequests;
    
    if (user.role?.toLowerCase() === 'department_head' && user.department && user.department.length > 0) {
      // Department head should only see requests from their department(s)
      relevantRequests = currentMonthRequests.filter(req => 
        user.department?.includes(req.department) // req.department is string
      );
    } else if (!['super_admin', 'hr'].includes(user.role?.toLowerCase() || '')) {
      // Other roles see only their own requests
      relevantRequests = currentMonthRequests.filter(req => req.employee_id === user.id);
    }
    // super_admin and hr will see all current month requests (relevantRequests remains unfiltered)
    
    // If there are no requests yet, return zeros without mock/sample data
    if (relevantRequests.length === 0) {
      return {
        totalRequests: 0,
        pendingRequests: 0,
        approvedRequests: 0,
        rejectedRequests: 0,
        totalHours: 0,
        approvedHours: 0
      };
    }
    
    // Calculate actual stats from real data
    const totalRequests = relevantRequests.length;
    const pendingRequests = relevantRequests.filter(req => 
      req.status === 'pending' || req.status === 'pending_vp_approval'
    ).length;
    const approvedRequests = relevantRequests.filter(req => 
      req.status === 'approved'
    ).length;
    const rejectedRequests = relevantRequests.filter(req => 
      req.status === 'rejected'
    ).length;
    
    // Calculate hours (only from approved requests)
    const approvedHours = relevantRequests
      .filter(req => req.status === 'approved')
      .reduce((sum, req) => sum + (req.hours || 0), 0);
    const totalHours = approvedHours; // Total hours shows only approved hours
    
    const result = {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalHours,
      approvedHours
    };
    
    return result;
  };
  
  const getDepartmentEmployees = async (departmentId: string): Promise<User[]> => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('department', departmentId)
        .eq('status', EmployeeStatus.ACTIVE);
      
      if (error) {
        return [];
      }
      
      if (data && data.length > 0) {
        const mappedEmployees = data.map(emp => ({
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
          firstName: emp.first_name,
          lastName: emp.last_name,
          email: emp.email,
          role: emp.role,
          department: emp.department,
          position: emp.position,
          shift: emp.shift,
          status: emp.status,
          residency: emp.residency,
          isActive: emp.status === EmployeeStatus.ACTIVE
        }));
        return mappedEmployees;
      } else {
        return [];
      }
    } catch {
      return [];
    }
  };
  
  const getAllEmployees = async (): Promise<User[]> => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('status', EmployeeStatus.ACTIVE);
      
      if (error) {
        return [];
      }
      
      if (data && data.length > 0) {
        const mappedEmployees = data.map(emp => ({
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
          firstName: emp.first_name,
          lastName: emp.last_name,
          email: emp.email,
          role: emp.role,
          department: emp.department,
          position: emp.position,
          shift: emp.shift,
          status: emp.status,
          residency: emp.residency,
          isActive: emp.status === EmployeeStatus.ACTIVE
        }));
        return mappedEmployees;
      } else {
        return [];
      }
    } catch {
      return [];
    }
  };

  return {
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getDepartmentEmployees,
    getAllEmployees
  };
}