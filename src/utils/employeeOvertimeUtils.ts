
import { OvertimeRequest } from "@/types"

export interface EmployeeOvertimeData {
  name: string
  hours: number
  requests: number
  value: number // for recharts compatibility
}

// Process data to group overtime hours by employee
export const processEmployeeOvertimeData = (
  data: OvertimeRequest[]
): EmployeeOvertimeData[] => {
  const employeeOvertimeData = data.reduce((acc, request) => {
    if (request.status === 'approved') {
      const existingEmployee = acc.find(e => e.name === request.employeeName)
      if (existingEmployee) {
        existingEmployee.hours += request.hours
        existingEmployee.requests += 1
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

// Calculate total approved overtime hours
export const calculateTotalOvertimeHours = (
  data: EmployeeOvertimeData[]
): number => data.reduce((sum, item) => sum + item.hours, 0)

// Calculate total approved overtime requests
export const calculateTotalApprovedRequests = (
  data: EmployeeOvertimeData[]
): number => data.reduce((sum, item) => sum + item.requests, 0)

// Define modern, visually appealing colors
export const OVERTIME_CHART_COLORS = [
  'hsl(174, 42%, 50%)',   // Teal green
  'hsl(14, 65%, 65%)',    // Coral/salmon
  'hsl(204, 35%, 25%)',   // Dark navy blue
  'hsl(33, 60%, 75%)',    // Tan/sand color
  'hsl(49, 55%, 65%)'     // Gold/yellow
]

// Create chart config object for applying colors
export const createChartConfig = (data: EmployeeOvertimeData[]) => {
  return data.reduce((config, employee, index) => {
    const key = employee.name.replace(/\s+/g, '_').toLowerCase()
    config[key] = {
      label: employee.name,
      color: OVERTIME_CHART_COLORS[index % OVERTIME_CHART_COLORS.length]
    }
    return config
  }, { hours: { label: "Overtime Hours" } })
}
