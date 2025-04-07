
import { OvertimeRequest, User } from "@/types"

/**
 * Hook for overtime analytics functionality
 */
export const useAnalyticsData = (
  overtimeRequests: OvertimeRequest[],
  employees: User[]
) => {
  
  const getOvertimeByDepartment = () => {
    try {
      const departmentData: { [key: string]: number } = {}
      let totalHours = 0;
      
      overtimeRequests.forEach(request => {
        if (request.department) {
          if (departmentData[request.department]) {
            departmentData[request.department] += request.hours
          } else {
            departmentData[request.department] = request.hours
          }
          totalHours += request.hours;
        }
      })
      
      return Object.entries(departmentData).map(([department, hours]) => ({
        department,
        hours,
        percentage: totalHours > 0 ? (hours / totalHours) * 100 : 0
      }))
    } catch (error) {
      console.error("Error in getOvertimeByDepartment:", error);
      return [];
    }
  }
  
  const getOvertimeTrend = () => {
    try {
      console.log("getOvertimeTrend - Processing requests:", overtimeRequests.length);
      
      if (!overtimeRequests || overtimeRequests.length === 0) {
        console.log("No overtime requests to process for trends");
        return [];
      }
      
      const monthlyData: { [key: string]: number } = {}
      
      // Process each request and aggregate by month
      overtimeRequests.forEach(request => {
        if (request.date) {
          try {
            // Extract month from date (works with both string and Date objects)
            let month: string;
            
            if (typeof request.date === 'string') {
              // If it contains a dash, it's likely a full date format (YYYY-MM-DD)
              if (request.date.includes('-')) {
                const dateObj = new Date(request.date);
                if (!isNaN(dateObj.getTime())) {
                  month = dateObj.toLocaleString('default', { month: 'short' });
                } else {
                  // Fallback for invalid dates
                  month = request.date.substring(0, 3); // Take first 3 chars as month abbr
                }
              } else {
                // It's already a month abbreviation or something else
                month = request.date;
              }
            } else if (request.date && typeof request.date === 'object' && 'getMonth' in request.date) {
              // Safely check if it's a Date object by looking for Date methods
              const dateObj = request.date as Date; // Explicit type cast for TypeScript
              month = dateObj.toLocaleString('default', { month: 'short' });
            } else {
              // Fallback for unknown type
              month = 'Unknown';
            }
            
            console.log(`Processed request date: ${request.date}, Month: ${month}, Hours: ${request.hours}`);
            
            if (monthlyData[month]) {
              monthlyData[month] += request.hours;
            } else {
              monthlyData[month] = request.hours;
            }
          } catch (dateError) {
            console.error(`Error processing date ${request.date}:`, dateError);
          }
        }
      });
      
      console.log("Monthly data aggregation:", monthlyData);
      
      // Convert the aggregated data to the expected format
      const result = Object.entries(monthlyData).map(([month, hours]) => ({
        name: month,
        value: hours,
        date: month,
        hours: hours
      }));
      
      console.log("Final overtime trend result:", result);
      return result;
    } catch (error) {
      console.error("Error in getOvertimeTrend:", error);
      return [];
    }
  }

  const getProductivityMetrics = () => {
    try {
      return [
        { name: 'Efficiency', value: 85 },
        { name: 'Accuracy', value: 92 },
        { name: 'On-Time Delivery', value: 98 },
      ];
    } catch (error) {
      console.error("Error in getProductivityMetrics:", error);
      return [];
    }
  }
  
  const getDepartmentComparison = () => {
    try {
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
    } catch (error) {
      console.error("Error in getDepartmentComparison:", error);
      return [];
    }
  }
  
  const getShiftOvertimeTrends = () => {
    try {
      // Create a map for months to ensure consistent data format
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const shiftMonthData: Record<string, { morningShift: number, afternoonShift: number, nightShift: number }> = {};
      
      // Initialize data structure with all months
      months.forEach(month => {
        shiftMonthData[month] = { 
          morningShift: 0, 
          afternoonShift: 0, 
          nightShift: 0 
        };
      });
      
      // Process request data
      overtimeRequests.forEach(req => {
        if (!req.date) return;
        
        const employee = employees.find(emp => emp.id === req.employeeId);
        if (!employee || !employee.shift) return;
        
        // Extract month from date
        let month: string;
        try {
          if (typeof req.date === 'string') {
            if (req.date.includes('-')) {
              // It's a full date string
              const dateObj = new Date(req.date);
              if (!isNaN(dateObj.getTime())) {
                month = dateObj.toLocaleString('default', { month: 'short' });
              } else {
                month = req.date.substring(0, 3);
              }
            } else {
              // It's already a month abbreviation
              month = req.date;
            }
          } else if (req.date && typeof req.date === 'object' && 'getMonth' in req.date) {
            // Safely check if it's a Date object by looking for Date methods
            const dateObj = req.date as Date; // Explicit type cast for TypeScript
            month = dateObj.toLocaleString('default', { month: 'short' });
          } else {
            month = 'Unknown';
          }
        } catch (error) {
          console.error("Error extracting month from date:", req.date, error);
          month = 'Unknown';
        }
        
        // Skip if month is invalid
        if (!months.includes(month)) {
          console.log(`Skipping invalid month: ${month} from date ${req.date}`);
          return;
        }
        
        // Map shift times to shift categories
        if (employee.shift.includes('Morning') || employee.shift.includes('AM')) {
          shiftMonthData[month].morningShift += req.hours;
        } else if (employee.shift.includes('Evening') || employee.shift.includes('Afternoon') || employee.shift.includes('PM')) {
          shiftMonthData[month].afternoonShift += req.hours;
        } else if (employee.shift.includes('Night') || employee.shift.includes('Overnight')) {
          shiftMonthData[month].nightShift += req.hours;
        } else {
          // Default to morning if can't categorize
          shiftMonthData[month].morningShift += req.hours;
        }
      });
      
      console.log("Shift month data:", shiftMonthData);
      
      // Convert to array format needed for chart
      const result = Object.entries(shiftMonthData)
        .filter(([_, data]) => data.morningShift > 0 || data.afternoonShift > 0 || data.nightShift > 0)
        .map(([month, data]) => ({
          month,
          morningShift: data.morningShift,
          afternoonShift: data.afternoonShift,
          nightShift: data.nightShift
        }));
        
      console.log("Final shift overtime trends:", result);
      return result;
    } catch (error) {
      console.error("Error in getShiftOvertimeTrends:", error);
      return [];
    }
  }
  
  const getResidencyData = () => {
    try {
      let residentHours = 0;
      let nonResidentHours = 0;
      let totalHours = 0;
      
      overtimeRequests.forEach(req => {
        const employee = employees.find(emp => emp.id === req.employeeId);
        if (!employee) return;
        
        if (employee.residency === 'Resident') {
          residentHours += req.hours;
        } else {
          nonResidentHours += req.hours;
        }
        
        totalHours += req.hours;
      });
      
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
    } catch (error) {
      console.error("Error in getResidencyData:", error);
      return [
        { category: 'Resident', value: 0, percentage: 50, color: '#4CAF50' },
        { category: 'Non-Resident', value: 0, percentage: 50, color: '#2196F3' }
      ];
    }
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
