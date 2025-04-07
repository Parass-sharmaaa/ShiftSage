
import { User, OvertimeRequest, UserProfile, Shift } from "@/types";

// Convert a database overtime request to our application format
export function mapDbRequestToOvertimeRequest(dbRequest: any): OvertimeRequest {
  return {
    id: dbRequest.id,
    employee_id: dbRequest.employee_id,
    employee_name: dbRequest.employee_name,
    employeeId: dbRequest.employee_id, // Add camelCase aliases
    employeeName: dbRequest.employee_name,
    department: dbRequest.department,
    date: dbRequest.date,
    hours: dbRequest.hours,
    start_time: dbRequest.start_time,
    startTime: dbRequest.start_time,
    end_time: dbRequest.end_time,
    endTime: dbRequest.end_time,
    justification: dbRequest.justification,
    status: dbRequest.status,
    submitted_at: dbRequest.submitted_at,
    submittedAt: dbRequest.submitted_at,
    updated_at: dbRequest.updated_at,
    updatedAt: dbRequest.updated_at,
    approver_id: dbRequest.approver_id,
    approverId: dbRequest.approver_id,
    approver_name: dbRequest.approver_name,
    approverName: dbRequest.approver_name,
    approver_comment: dbRequest.approver_comment,
    approverComment: dbRequest.approver_comment,
    vp_approval_required: dbRequest.vp_approval_required,
    vpApprovalRequired: dbRequest.vp_approval_required
  };
}

// Convert user profile to regular user
export function userProfileToUser(profile: UserProfile | null): User | null {
  if (!profile) return null;
  
  return {
    id: profile.id,
    email: profile.email,
    role: profile.role as UserRole,
    name: profile.name,
    firstName: profile.firstName,
    lastName: profile.lastName,
    department: profile.department,
    position: profile.position,
    avatar: profile.avatar,
    isActive: profile.isActive,
    workerType: profile.workerType,
    shift: profile.shift
  };
}

// Map database shift to application shift
export function mapDbShiftToShift(dbShift: any): Shift {
  return {
    id: dbShift.id,
    name: dbShift.name,
    start_time: dbShift.start_time,
    end_time: dbShift.end_time,
    startTime: dbShift.start_time,
    endTime: dbShift.end_time,
    created_at: dbShift.created_at,
    updated_at: dbShift.updated_at
  };
}
