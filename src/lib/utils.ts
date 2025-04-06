import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { UserRole } from "@/types"
 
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
      return role;
  }
}
