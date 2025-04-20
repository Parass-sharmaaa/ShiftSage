import { OvertimeRequest, User } from '@/types'

/**
 * Filter overtime requests by user ID
 * @param overtimeRequests - Array of all overtime requests
 * @param userId - User identifier to filter by
 * @returns Filtered array of overtime requests for the specified user
 */
export const filterUserRequests = (
  overtimeRequests: OvertimeRequest[], 
  userId: string
): OvertimeRequest[] => {
  return overtimeRequests.filter(request => request.employeeId === userId)
}

/**
 * Filter overtime requests by department
 * @param overtimeRequests - Array of all overtime requests
 * @param department - Department identifier to filter by
 * @returns Filtered array of overtime requests for the specified department
 */
export const filterDepartmentRequests = (
  overtimeRequests: OvertimeRequest[], 
  department: string
): OvertimeRequest[] => {
  return overtimeRequests.filter(request => request.department === department)
}

/**
 * Filter pending overtime requests based on user role
 * @param overtimeRequests - Array of all overtime requests
 * @param user - Current user
 * @returns Filtered array of pending overtime requests relevant to the user
 */
export const filterPendingRequests = (
  overtimeRequests: OvertimeRequest[],
  user: User | null
): OvertimeRequest[] => {
  if (!user) return [];
  
  // For super_admin, show all requests that require VP approval (over 104 hours)
  if (user.role === 'super_admin') {
    return overtimeRequests.filter(req => 
      req.status?.toLowerCase() === 'pending_vp_approval' || 
      (req.status?.toLowerCase() === 'pending' && req.vpApprovalRequired === true)
    );
  }
  
  // For plant_manager, show normal pending requests from their departments
  // but exclude those that require VP approval
  if (user.role === 'plant_manager') {
    return overtimeRequests.filter(req => 
      req.status?.toLowerCase() === 'pending' && 
      req.department === user.department &&
      !req.vpApprovalRequired
    );
  }
  
  // For department_head, show all pending requests in their department
  // They'll see requests they submitted too, but won't be able to approve them
  if (user.role === 'department_head') {
    return overtimeRequests.filter(req => 
      req.status?.toLowerCase() === 'pending' && 
      req.department === user.department
    );
  }
  
  // Default case (should not normally happen)
  return [];
}
