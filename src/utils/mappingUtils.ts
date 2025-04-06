
import { EmployeeOvertimeHour, EmployeeShift, ShiftMapping } from "@/types/supabase";
import { OvertimeRequest, User, Shift, UserRole } from "@/types";

// Map database overtime record to app OvertimeRequest model
export function mapDbOvertimeToAppRequest(overtime: EmployeeOvertimeHour): OvertimeRequest {
  return {
    id: overtime.id,
    employeeId: overtime.employee_id,
    employeeName: "Employee", // This would be filled in by joining with employee data
    department: "",
    date: overtime.date,
    hours: overtime.hours,
    startTime: "",
    endTime: "",
    justification: overtime.reason || "",
    status: "approved",
    submittedAt: overtime.created_at,
    updatedAt: overtime.updated_at
  };
}

// Map database shift to app Shift model
export function mapDbShiftToAppShift(shift: any): ShiftMapping {
  return {
    id: shift.id,
    name: shift.name,
    startTime: shift.start_time,
    endTime: shift.end_time
  };
}

// Convert database role string to UserRole type
export function mapDbRoleToUserRole(role: string): UserRole {
  switch (role.toLowerCase()) {
    case "admin":
      return "super_admin"; // Changed from "administrator" to "super_admin"
    case "administrator":
      return "super_admin"; // Changed from "administrator" to "super_admin"
    case "employee":
      return "employee";
    case "manager":
    case "department_head":
      return "department_head";
    case "hr":
      return "hr";
    case "plant_manager":
      return "plant_manager";
    case "super_admin":
      return "super_admin";
    case "app_owner":
      return "app_owner";
    default:
      return "employee";
  }
}
