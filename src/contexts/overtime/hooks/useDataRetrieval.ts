import { User, OvertimeRequest } from "@/types";
import { supabase } from "@/integrations/supabase/client";
import { safeErrorLog } from "@/utils/logging";

/**
 * Hook for overtime data retrieval functionality
 */
export const useDataRetrieval = (
  user: { id: string; name?: string; role?: string; department?: string } | null,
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
  
  const getPendingRequests = () => {
    if (!user) return [];
    
    if (user?.role === 'super_admin') {
      // Show only requests from department head with status pending_vp_approval, or plant manager with status pending
      return overtimeRequests.filter(request => {
        const creatorRole = request.created_by_role?.toLowerCase();
        return (
          (creatorRole === 'department_head' && request.status === 'pending_vp_approval') ||
          (creatorRole === 'plant_manager' && request.status === 'pending')
        );
      });
    }
    
    if (user?.department && (user?.role === 'plant_manager' || user?.role === 'hr')) {
      return overtimeRequests.filter(request => 
        request.status?.toLowerCase() === 'pending' && 
        request.department === user.department &&
        !request.vpApprovalRequired
      );
    }
    
    if (user?.role === 'department_head') {
      return overtimeRequests.filter(request => 
        request.status?.toLowerCase() === 'pending' && 
        request.department === user.department
      );
    }
    
    return [];
  };
  
  const getDepartmentRequests = () => {
    if (!user || !user.department) return [];
    // Include all requests from the department, regardless of status or threshold
    return overtimeRequests.filter(request => request.department === user.department);
  };
  
  const getDashboardStats = () => {
    const userRequests = getUserRequests();
    const totalRequests = userRequests.length;
    const pendingRequests = userRequests.filter(req => req.status === 'pending').length;
    const approvedRequests = userRequests.filter(req => req.status === 'approved').length;
    const rejectedRequests = userRequests.filter(req => req.status === 'rejected').length;
    
    const totalHours = userRequests.reduce((sum, req) => sum + req.hours, 0);
    const approvedHours = userRequests.filter(req => req.status === 'approved').reduce((sum, req) => sum + req.hours, 0);
    
    return {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalHours,
      approvedHours
    };
  };
  
  const getDepartmentEmployees = async (departmentId: string): Promise<User[]> => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('department', departmentId)
        .eq('status', 'Active');
      
      if (error) {
        safeErrorLog("DataRetrieval", error, "Error fetching department employees");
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
          isActive: emp.status === 'Active'
        }));
        // console.log(`Found ${mappedEmployees.length} employees in department ${departmentId}`);
        return mappedEmployees;
      } else {
        // console.log(`No employees found in department ${departmentId}`);
        return [];
      }
    } catch (error) {
      safeErrorLog("DataRetrieval", error, "Error fetching department employees");
      return [];
    }
  };
  
  const getAllEmployees = async (): Promise<User[]> => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('status', 'Active');
      
      if (error) {
        safeErrorLog("DataRetrieval", error, "Error fetching all employees");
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
          isActive: emp.status === 'Active'
        }));
        // console.log(`Found ${mappedEmployees.length} total employees`);
        return mappedEmployees;
      } else {
        // console.log('No employees found');
        return [];
      }
    } catch (error) {
      safeErrorLog("DataRetrieval", error, "Error fetching all employees");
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