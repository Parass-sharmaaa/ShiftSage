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
  const departmentArr = Array.isArray(department) ? department : [department];
  return overtimeRequests.filter(request => {
    const reqDepartments = Array.isArray(request.department) ? request.department : [request.department];
    return reqDepartments.some(dep => departmentArr.includes(dep));
  });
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
  
  // For super_admin, show only requests that require VP approval
  if (user.role === 'super_admin') {
    return overtimeRequests.filter(req => 
      req.vp_approval_required === true && 
      (req.status?.toLowerCase() === 'pending_vp_approval' || req.status?.toLowerCase() === 'pending')
    );
  }
  
  // For plant_manager, show only requests that explicitly don't require VP approval
  if (user.role === 'plant_manager') {
    // Plant manager should see requests from ALL their departments
    if (!user.department || user.department.length === 0) return []; // No departments, no requests
    return overtimeRequests.filter(req => 
      req.status?.toLowerCase() === 'pending' && 
      user.department.includes(req.department as string) && // req.department is string
      req.vp_approval_required === false
    );
  }
  
  // For department_head, show all pending requests in their department(s)
  if (user.role === 'department_head') {
    if (!user.department || user.department.length === 0) return []; // No departments, no requests
    return overtimeRequests.filter(req => 
      req.status?.toLowerCase() === 'pending' && 
      user.department.includes(req.department as string) // req.department is string
    );
  }
  
  // Default case (should not normally happen)
  return [];
}
