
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
    if (user?.role === 'super_admin') {
      return overtimeRequests.filter(request => request.status === 'pending_vp_approval' || request.vpApprovalRequired)
    }
    return overtimeRequests.filter(request => request.status === 'pending')
  }
  
  const getDepartmentRequests = () => {
    if (!user) return []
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
  
  return {
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts
  }
}
