import { OvertimeRequest } from "@/types"
import { OvertimeStatus } from "@/types/enums"

export interface EmployeeOvertimeData {
  name: string
  hours: number
  requests: number
  value: number // for recharts compatibility
}

/**
 * Process data to group overtime hours by employee
 * @param data - Array of overtime requests
 * @returns Processed employee overtime data suitable for charts and tables
 */
export const processEmployeeOvertimeData = (
  data: OvertimeRequest[]
): EmployeeOvertimeData[] => {
  if (!data || data.length === 0) {
    return [];
  }

  const employeeOvertimeData = data.reduce((acc, request) => {
    if (request.status === OvertimeStatus.APPROVED) {
      const existingEmployee = acc.find(e => e.name === request.employeeName)
      if (existingEmployee) {
        existingEmployee.hours += request.hours
        existingEmployee.requests += 1
        existingEmployee.value = existingEmployee.hours // Update value for recharts
      } else {
        acc.push({ 
          name: request.employeeName, 
          hours: request.hours,
          requests: 1,
          value: request.hours // for recharts compatibility
        })
      }
    }
    return acc
  }, [] as EmployeeOvertimeData[])
  
  // Sort employee data by hours (descending)
  return employeeOvertimeData.sort((a, b) => b.hours - a.hours)
}

/**
 * Calculate total approved overtime hours
 * @param data - Array of employee overtime data
 * @returns Sum of all overtime hours
 */
export const calculateTotalOvertimeHours = (
  data: EmployeeOvertimeData[]
): number => {
  if (!data || data.length === 0) {
    return 0;
  }
  return data.reduce((sum, item) => sum + item.hours, 0)
}

/**
 * Calculate total approved overtime requests
 * @param data - Array of employee overtime data
 * @returns Count of all overtime requests
 */
export const calculateTotalApprovedRequests = (
  data: EmployeeOvertimeData[]
): number => {
  if (!data || data.length === 0) {
    return 0;
  }
  return data.reduce((sum, item) => sum + item.requests, 0)
}

// Define modern, visually appealing colors based on the design
export const OVERTIME_CHART_COLORS = [
  '#4F46E5',   // Primary blue
  '#F59E0B',   // Amber
  '#10B981',   // Green
  '#6366F1',   // Indigo
  '#EF4444'    // Red
]

/**
 * Create chart configuration object for applying colors
 * @param data - Array of employee overtime data
 * @returns Chart configuration with color mappings
 */
export const createChartConfig = (data: EmployeeOvertimeData[]) => {
  if (!data || data.length === 0) {
    return { hours: { label: "Overtime Hours", color: OVERTIME_CHART_COLORS[0], theme: { light: OVERTIME_CHART_COLORS[0], dark: OVERTIME_CHART_COLORS[1] } } };
  }
  
  return data.reduce((config, employee, index) => {
    const key = employee.name.replace(/\s+/g, '_').toLowerCase()
    config[key] = {
      label: employee.name,
      color: OVERTIME_CHART_COLORS[index % OVERTIME_CHART_COLORS.length],
      theme: { light: OVERTIME_CHART_COLORS[index % OVERTIME_CHART_COLORS.length], dark: OVERTIME_CHART_COLORS[(index + 1) % OVERTIME_CHART_COLORS.length] }
    }
    return config
  }, { hours: { label: "Overtime Hours" } })
}
