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
  return overtimeRequests.filter(request => request.department === department);
}

/**
 * Safely checks if a request status matches one of the expected statuses
 * @param status - Status string to check
 * @param expectedStatuses - Array of expected status strings
 * @returns Boolean indicating if status matches any expected status
 */
export const hasStatusOf = (
  status: string | undefined | null,
  expectedStatuses: string[]
): boolean => {
  if (!status) return false;
  return expectedStatuses.some(s => status.toLowerCase() === s.toLowerCase());
};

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
  
  // For super_admin, show requests from plant managers or department heads with vp_approval_required
  if (user.role === 'super_admin') {
    return overtimeRequests.filter(req => 
      // 1. status - pending or pending_vp_approval AND role - plant_manager
      (hasStatusOf(req.status, ['pending', 'pending_vp_approval']) && 
       req.created_by_role?.toLowerCase() === 'plant_manager') ||
      // 2. status - pending or pending_vp_approval AND role - department_head AND vp_approval_required = true
      (hasStatusOf(req.status, ['pending', 'pending_vp_approval']) && 
       req.created_by_role?.toLowerCase() === 'department_head' && 
       req.vp_approval_required === true)
    );
  }
  
  // For plant_manager, show only requests that explicitly don't require VP approval
  if (user.role === 'plant_manager') {
    // Plant manager should see requests from ALL their departments
    if (!user.department || user.department.length === 0) return []; // No departments, no requests
    return overtimeRequests.filter(req => 
      hasStatusOf(req.status, ['pending']) && 
      user.department.includes(req.department as string) && // req.department is string
      req.vp_approval_required === false
    );
  }
  
  // For department_head, show all pending requests in their department(s)
  if (user.role === 'department_head') {
    if (!user.department || user.department.length === 0) return []; // No departments, no requests
    return overtimeRequests.filter(req => 
      hasStatusOf(req.status, ['pending']) && 
      user.department.includes(req.department as string) // req.department is string
    );
  }
  
  // Default case (should not normally happen)
  return [];
}
