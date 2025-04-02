
import { OvertimeRequest, User } from '@/types'

export const filterUserRequests = (
  overtimeRequests: OvertimeRequest[], 
  userId: string
): OvertimeRequest[] => {
  return overtimeRequests.filter(request => request.employeeId === userId)
}

export const filterDepartmentRequests = (
  overtimeRequests: OvertimeRequest[], 
  department: string
): OvertimeRequest[] => {
  return overtimeRequests.filter(request => request.department === department)
}

export const filterPendingRequests = (
  overtimeRequests: OvertimeRequest[],
  user: User | null
): OvertimeRequest[] => {
  if (!user) return [];
  
  // For super_admin, show all requests that require VP approval (over 104 hours)
  if (user.role === 'super_admin') {
    return overtimeRequests.filter(req => 
      req.status === 'pending_vp_approval' || 
      req.vpApprovalRequired === true
    );
  }
  
  // For plant_manager, show normal pending requests from their departments
  if (user.role === 'plant_manager') {
    return overtimeRequests.filter(req => 
      req.status === 'pending' && 
      !req.vpApprovalRequired
    );
  }
  
  // Default case (should not normally happen)
  return [];
}
