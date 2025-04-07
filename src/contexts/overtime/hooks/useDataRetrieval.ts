
import { OvertimeRequest, User, Shift } from "@/types"

/**
 * Hook for overtime request data retrieval functionality
 */
export const useDataRetrieval = (
  user: any,
  overtimeRequests: OvertimeRequest[],
  employees: User[],
  shifts: Shift[]
) => {
  
  const getOvertimeRequestById = (id: string) => {
    return overtimeRequests.find(request => request.id === id) || null
  }
  
  const getUserRequests = () => {
    if (!user) return []
    return overtimeRequests.filter(request => request.employeeId === user.id)
  }
  
  const getPendingRequests = () => {
    if (!user) return []
    
    // Super admins should see all pending requests plus those requiring VP approval
    if (user?.role === 'super_admin') {
      return overtimeRequests.filter(request => 
        request.status === 'pending' || 
        request.status === 'pending_vp_approval' || 
        request.vpApprovalRequired
      )
    }
    
    // For other roles with approval permissions, show pending requests in their department
    if (user?.department && (user?.role === 'plant_manager' || user?.role === 'hr')) {
      return overtimeRequests.filter(request => 
        request.status === 'pending' && 
        request.department === user.department &&
        !request.vpApprovalRequired
      )
    }
    
    return []
  }
  
  const getDepartmentRequests = () => {
    if (!user) return []
    
    // For super_admin, show all requests across departments
    if (user.role === 'super_admin') {
      return overtimeRequests
    }
    
    // For others, filter by their department
    return overtimeRequests.filter(request => request.department === user.department)
  }
  
  const getDashboardStats = () => {
    const userRequests = getUserRequests()
    const totalRequests = userRequests.length
    const pendingRequests = userRequests.filter(req => req.status === 'pending').length
    const approvedRequests = userRequests.filter(req => req.status === 'approved').length
    const rejectedRequests = userRequests.filter(req => req.status === 'rejected').length
    
    const totalHours = userRequests.reduce((sum, req) => sum + req.hours, 0)
    const approvedHours = userRequests.filter(req => req.status === 'approved').reduce((sum, req) => sum + req.hours, 0)
    
    return {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalHours,
      approvedHours
    }
  }
  
  const getDepartmentEmployees = (departmentId: string) => {
    return employees.filter(employee => employee.department === departmentId);
  }

  const getAllEmployees = () => {
    return employees;
  }

  const getShifts = () => {
    return shifts;
  }
  
  // New method to get all overtime requests (primarily for super_admin)
  const getAllRequests = () => {
    if (user?.role === 'super_admin') {
      return overtimeRequests;
    }
    
    // For non-admin users, return an empty array or filtered results based on department
    if (user?.department) {
      return overtimeRequests.filter(request => request.department === user.department);
    }
    
    return [];
  }
  
  return {
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    getAllRequests  // Export the new method
  }
}
