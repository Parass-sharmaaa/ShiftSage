/**
 * Analytics-related type definitions
 */

export interface EmployeeAnalyticsDetail {
  name: string;
  hours: number;
  employee_id?: string;
}

export interface DepartmentAnalyticsData {
  hours: number;
  employees: Set<string>;
  employeeDetails: Map<string, EmployeeAnalyticsDetail>;
}

export type DepartmentDataMap = Record<string, DepartmentAnalyticsData>;

// Additional analytics types can be added here
export interface DepartmentComparisonResult {
  department: string;
  hours: number;
  perEmployee: number;
  employeeBreakdown: EmployeeAnalyticsDetail[];
} 