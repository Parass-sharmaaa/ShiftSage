import { User, OvertimeRequest, Shift, DashboardStats, OvertimeByDepartment } from '@/types'
import { OvertimeStatus, UserRole } from '@/types/enums'

/**
 * Custom hook to provide overtime data retrieval methods
 * separated from the main useOvertimeData hook for better organization
 */
export function useOvertimeDataRetrieval(
  user: User | null,
  employees: User[],
  overtimeRequests: OvertimeRequest[],
  shifts: Shift[]
) {
  /**
   * Get overtime requests submitted by the current user
   */
  const getUserRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return overtimeRequests.filter(request => request.employee_id === user.id)
  }
  
  /**
   * Get pending overtime requests that need approval
   */
  const getPendingRequests = (): OvertimeRequest[] => {
    if (!user) return []
    
    if (user.role === UserRole.SUPER_ADMIN) {
      return overtimeRequests.filter(request => 
        request.status === OvertimeStatus.PENDING_VP_APPROVAL
      )
    }
    
    // For roles like department_head or plant_manager who might have multiple departments
    if ((user.role === UserRole.DEPARTMENT_HEAD || user.role === UserRole.PLANT_MANAGER) && user.department && user.department.length > 0) {
      if (user.role === UserRole.DEPARTMENT_HEAD) {
        // Department heads see ONLY superintendent requests with pending_dh_approval status
        return overtimeRequests.filter(request => 
          user.department!.includes(request.department) && 
          request.created_by_role?.toLowerCase() === UserRole.SUPERINTENDENT && 
          request.status === OvertimeStatus.PENDING_DH_APPROVAL
        );
      }
      if (user.role === UserRole.PLANT_MANAGER) {
        // Plant managers see pending_pm_approval (superintendent workflow) and legacy pending requests
        return overtimeRequests.filter(request => 
          user.department!.includes(request.department) && ( // request.department is string
            // 1. Superintendent requests approved by DH, needing PM approval
            (request.created_by_role?.toLowerCase() === UserRole.SUPERINTENDENT && 
             request.status === OvertimeStatus.PENDING_PM_APPROVAL) ||
            // 2. Legacy department head requests not requiring VP approval
            (request.created_by_role?.toLowerCase() === UserRole.DEPARTMENT_HEAD && 
             request.status === OvertimeStatus.PENDING && 
             !request.vp_approval_required)
          )
        );
      }
    }
    
    // Superintendents don't approve requests - they only create them
    if (user.role === UserRole.SUPERINTENDENT) {
      return [];
    }
    
    // Fallback for other users with a department, or if the above roles only have one/no department (though covered by length check)
    // This part might need more specific role-based logic if other roles can have departments and view pending items.
    // For now, if it's not a multi-dept role as above, and they have a department, filter by the first one.
    // This maintains some of the original structure if user.department was ever a single string for some roles.
    if (user.department && user.department.length > 0) { 
      const userDept = user.department[0]; // Default to first department if not a specific multi-dept role from above
      return overtimeRequests.filter(request => 
        request.status === OvertimeStatus.PENDING && 
        request.department === userDept 
      );
    }
    
    return []
  }
  
  /**
   * Get all overtime requests for the current user's department(s)
   */
  const getDepartmentRequests = (): OvertimeRequest[] => {
    if (!user || !user.department || user.department.length === 0) return [];
    // Returns requests if their single department string is in the user's department array
    return overtimeRequests.filter(request => 
      user.department!.includes(request.department) // request.department is string
    );
  }
  
  /**
   * Get a specific overtime request by ID
   */
  const getOvertimeRequestById = (id: string): OvertimeRequest | null => {
    return overtimeRequests.find(request => request.id === id) || null
  }
  
  /**
   * Get dashboard statistics for the current user
   */
  const getDashboardStats = (): DashboardStats => {
    const userRequests = getUserRequests()
    const totalRequests = userRequests.length
    const pendingRequests = userRequests.filter(req => req.status === OvertimeStatus.PENDING).length
    const approvedRequests = userRequests.filter(req => req.status === OvertimeStatus.APPROVED).length
    const rejectedRequests = userRequests.filter(req => req.status === OvertimeStatus.REJECTED).length
    
    const totalHours = userRequests.reduce((sum, req) => sum + req.hours, 0)
    const approvedHours = userRequests
      .filter(req => req.status === OvertimeStatus.APPROVED)
      .reduce((sum, req) => sum + req.hours, 0)
    
    return {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalHours,
      approvedHours
    }
  }
  
  /**
   * Get overtime by department for analytics
   */
  const getOvertimeByDepartment = (): OvertimeByDepartment[] => {
    const departmentData: { [key: string]: number } = {}
    let totalHours = 0;
    
    overtimeRequests.forEach(request => {
      if (!request.department) return
      
      if (departmentData[request.department]) {
        departmentData[request.department] += request.hours
      } else {
        departmentData[request.department] = request.hours
      }
      totalHours += request.hours;
    })
    
    return Object.entries(departmentData).map(([department, hours]) => ({
      department,
      hours,
      percentage: totalHours > 0 ? (hours / totalHours) * 100 : 0
    }))
  }
  
  /**
   * Get employees in a specific department
   */
  const getDepartmentEmployees = (departmentId: string): User[] => {
    return employees.filter(employee => Array.isArray(employee.department) ? employee.department.includes(departmentId) : employee.department === departmentId)
  }
  
  /**
   * Get all employees
   */
  const getAllEmployees = (): User[] => {
    return employees
  }
  
  /**
   * Get all shifts
   */
  const getShifts = (): Shift[] => {
    return shifts
  }
  
  return {
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getOvertimeRequestById,
    getDashboardStats,
    getOvertimeByDepartment,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts
  }
}
