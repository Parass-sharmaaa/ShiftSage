import { User, OvertimeRequest, UserProfile, Shift } from "@/types";

// Convert a database overtime request to our application format
export function mapDbRequestToOvertimeRequest(dbRequest: unknown): OvertimeRequest {
  const req = dbRequest as Record<string, unknown>;
  return {
    id: req.id as string,
    employee_id: req.employee_id as string,
    employee_name: req.employee_name as string,
    employeeId: req.employee_id as string, // Add camelCase aliases
    employeeName: req.employee_name as string,
    department: req.department as string,
    date: req.date as string,
    hours: req.hours as number,
    start_time: req.start_time as string,
    startTime: req.start_time as string,
    end_time: req.end_time as string,
    endTime: req.end_time as string,
    justification: req.justification as string,
    status: req.status as string,
    submitted_at: req.submitted_at as string,
    submittedAt: req.submitted_at as string,
    updated_at: req.updated_at as string,
    updatedAt: req.updated_at as string,
    approver_id: req.approver_id as string,
    approverId: req.approver_id as string,
    approver_name: req.approver_name as string,
    approverName: req.approver_name as string,
    approver_comment: req.approver_comment as string,
    approverComment: req.approver_comment as string,
    vp_approval_required: req.vp_approval_required as boolean,
    vpApprovalRequired: req.vp_approval_required as boolean
  };
}

// Convert user profile to regular user
export function userProfileToUser(profile: UserProfile | null): User | null {
  if (!profile) return null;
  
  return {
    id: profile.id,
    email: profile.email,
    role: profile.role,
    name: profile.name,
    firstName: profile.firstName,
    lastName: profile.lastName,
    department: Array.isArray(profile.department) ? profile.department : (profile.department ? [profile.department as unknown as string] : []),
    position: profile.position,
    avatar: profile.avatar,
    isActive: profile.isActive,
    workerType: profile.workerType,
    shift: profile.shift
  };
}

// Map database shift to application shift
export function mapDbShiftToShift(dbShift: unknown): Shift {
  const shift = dbShift as Record<string, unknown>;
  return {
    id: shift.id as string,
    name: shift.name as string,
    start_time: shift.start_time as string,
    end_time: shift.end_time as string,
    startTime: shift.start_time as string,
    endTime: shift.end_time as string,
    created_at: shift.created_at as string,
    updated_at: shift.updated_at as string
  };
}
