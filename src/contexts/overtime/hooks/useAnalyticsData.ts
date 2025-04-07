
import { OvertimeRequest, User } from "@/types"

/**
 * Hook for overtime analytics functionality
 */
export const useAnalyticsData = (
  overtimeRequests: OvertimeRequest[],
  employees: User[]
) => {
  
  const getOvertimeByDepartment = () => {
    const departmentData: { [key: string]: number } = {}
    let totalHours = 0;
    
    overtimeRequests.forEach(request => {
      if (departmentData[request.department]) {
        departmentData[request.department] += request.hours
      } else {
        departmentData[request.department] = request.hours
      }
      totalHours += request.hours;
    })
    
    return Object.entries(departmentData).map(([department, hours]) => ({
      department,
      hours,
      percentage: totalHours > 0 ? (hours / totalHours) * 100 : 0
    }))
  }
  
  const getOvertimeTrend = () => {
    const monthlyData: { [key: string]: number } = {}
    
    overtimeRequests.forEach(request => {
      const month = new Date(request.date).toLocaleString('default', { month: 'long' })
      if (monthlyData[month]) {
        monthlyData[month] += request.hours
      } else {
        monthlyData[month] = request.hours
      }
    })
    
    return Object.entries(monthlyData).map(([month, hours]) => ({
      name: month,
      value: hours
    }))
  }

  const getProductivityMetrics = async () => {
    return [
      { name: 'Efficiency', value: 85 },
      { name: 'Accuracy', value: 92 },
      { name: 'On-Time Delivery', value: 98 },
    ];
  }
  
  const getDepartmentComparison = () => {
    const deptData: { [key: string]: { hours: number, employees: number } } = {}
    
    employees.forEach(emp => {
      if (!emp.department) return
      
      if (!deptData[emp.department]) {
        deptData[emp.department] = { hours: 0, employees: 0 }
      }
      
      deptData[emp.department].employees += 1
    })
    
    overtimeRequests.forEach(req => {
      if (!req.department) return
      
      if (!deptData[req.department]) {
        deptData[req.department] = { hours: 0, employees: 0 }
      }
      
      deptData[req.department].hours += req.hours
    })
    
    return Object.entries(deptData).map(([department, data]) => ({
      department,
      hours: data.hours,
      perEmployee: data.employees > 0 ? data.hours / data.employees : 0
    }))
  }
  
  const getShiftOvertimeTrends = () => {
    const shiftData: { [key: string]: number } = {}
    
    overtimeRequests.forEach(req => {
      const employee = employees.find(emp => emp.id === req.employeeId)
      if (!employee || !employee.shift) return
      
      if (!shiftData[employee.shift]) {
        shiftData[employee.shift] = 0
      }
      
      shiftData[employee.shift] += req.hours
    })
    
    return Object.entries(shiftData).map(([shift, overtimeHours]) => ({
      shift,
      overtimeHours
    }))
  }
  
  const getResidencyData = () => {
    let residentHours = 0
    let nonResidentHours = 0
    let totalHours = 0
    
    overtimeRequests.forEach(req => {
      const employee = employees.find(emp => emp.id === req.employeeId)
      if (!employee) return
      
      if (employee.residency === 'Resident') {
        residentHours += req.hours
      } else {
        nonResidentHours += req.hours
      }
      
      totalHours += req.hours
    })
    
    return [
      { 
        category: 'Resident', 
        value: residentHours, 
        percentage: totalHours > 0 ? (residentHours / totalHours) * 100 : 0, 
        color: '#4CAF50' 
      },
      { 
        category: 'Non-Resident', 
        value: nonResidentHours, 
        percentage: totalHours > 0 ? (nonResidentHours / totalHours) * 100 : 0, 
        color: '#2196F3' 
      },
    ];
  }
  
  return {
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
  }
}
