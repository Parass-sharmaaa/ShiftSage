import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { UserRole, OvertimeStatus, User, OvertimeRequest } from "@/types"
import { format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'department_head':
      return 'Department Head';
    case 'plant_manager':
      return 'Plant Manager';
    case 'hr':
      return 'HR';
    case 'super_admin':
      return 'Super Admin';
    case 'employee':
      return 'Employee';
    case 'app_owner':
      return 'App Owner';
    default:
      return String(role);
  }
}

// Date and time formatting utilities
export function formatDate(dateString?: string): string {
  if (!dateString) return 'N/A';
  try {
    return format(new Date(dateString), 'MMM d, yyyy');
  } catch {
    return dateString;
  }
}

export function formatTime(timeString?: string): string {
  if (!timeString) return 'N/A';
  try {
    // Handle both time strings and datetime strings
    const date = timeString.includes('T') 
      ? new Date(timeString) 
      : new Date(`1970-01-01T${timeString}`);
    
    return format(date, 'h:mm a');
  } catch {
    return timeString;
  }
}

export function formatDatetime(datetimeString?: string): string {
  if (!datetimeString) return 'N/A';
  try {
    return format(new Date(datetimeString), 'MMM d, yyyy h:mm a');
  } catch {
    return datetimeString;
  }
}

export function formatHours(hours?: number): string {
  if (hours === undefined || hours === null) return 'N/A';
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

// Status color utility
export function getStatusColor(status: OvertimeStatus): string {
  switch (status) {
    case 'approved':
      return 'bg-green-600 hover:bg-green-700';
    case 'rejected':
      return 'bg-red-500 hover:bg-red-600';
    case 'pending':
      return 'bg-orange-500 hover:bg-orange-600';
    case 'pending_vp_approval':
      return 'bg-purple-500 hover:bg-purple-600';
    default:
      return 'bg-slate-500 hover:bg-slate-600';
  }
}

// Permission functions
export function canApproveOvertime(user: User): boolean {
  const approvalRoles: UserRole[] = ['department_head', 'plant_manager', 'hr', 'super_admin', 'app_owner'];
  return approvalRoles.includes(user.role as UserRole);
}

export function canEditRequest(user: User, request: OvertimeRequest): boolean {
  // Only request creator or admin can edit
  const isCreator = user.id === request.submittedById;
  const isAdmin = user.role === 'super_admin' || user.role === 'app_owner';
  const isPending = request.status === 'pending';
  
  return (isCreator || isAdmin) && isPending;
}

/**
 * Returns ISO string (YYYY-MM-DD) for yesterday's date
 * Useful for date input min attribute to allow selecting yesterday
 * Handles timezone issues by setting time to noon
 */
export function getYesterdayDate(): string {
  const today = new Date();
  // Set to noon to avoid timezone issues
  today.setHours(12, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
}
