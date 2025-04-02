import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { OvertimeRequest, OvertimeStatus, User, UserRole } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function formatTime(time: string): string {
  return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatDatetime(datetime: string): string {
  return new Date(datetime).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatHours(hours: number): string {
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`
}

export function getStatusColor(status: OvertimeStatus): string {
  switch (status) {
    case 'pending':
      return 'status-pending'
    case 'pending_vp_approval':
      return 'status-pending-vp'
    case 'approved':
      return 'status-approved'
    case 'rejected':
      return 'status-rejected'
    default:
      return ''
  }
}

export function calculateTotalHours(requests: OvertimeRequest[]): number {
  return requests.reduce((total, request) => total + request.hours, 0)
}

export function calculateApprovedHours(requests: OvertimeRequest[]): number {
  return requests
    .filter(request => request.status === 'approved')
    .reduce((total, request) => total + request.hours, 0)
}

export function canApproveOvertime(user: User): boolean {
  return ['plant_manager', 'senior_management', 'administrator', 'vp'].includes(user.role)
}

export function canEditRequest(user: User, request: OvertimeRequest): boolean {
  if (user.role === 'administrator') return true
  
  if (user.role === 'plant_manager' || user.role === 'senior_management' || user.role === 'vp') {
    const requestDate = new Date(request.date)
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    
    // Managers can edit requests from their department if the request is from yesterday or earlier
    return user.department === request.department && 
      requestDate.toDateString() === yesterday.toDateString()
  }
  
  // Department heads can edit their own pending requests
  return user.role === 'department_head' && request.status === 'pending'
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'department_head':
      return 'Department Head'
    case 'plant_manager':
      return 'Plant Manager'
    case 'senior_management':
      return 'Senior Management'
    case 'vp':
      return 'VP'
    case 'hr':
      return 'HR'
    case 'administrator':
      return 'Administrator'
    default:
      return role
  }
}

export function generateTimeOptions(): string[] {
  const times: string[] = []
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const formattedHour = hour.toString().padStart(2, '0')
      const formattedMinute = minute.toString().padStart(2, '0')
      times.push(`${formattedHour}:${formattedMinute}`)
    }
  }
  return times
}
