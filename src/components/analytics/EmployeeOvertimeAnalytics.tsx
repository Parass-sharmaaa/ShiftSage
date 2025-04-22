import React, { useState, useEffect, useMemo } from "react"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts"
import { User } from "@/types"

// Add type:
type EmployeeMonthlyData = {
  employeeId: string;
  employeeName: string;
  totalHours: number;
  months: Record<string, number>;
};

// Add types:
type DayWiseData = {
  date: string;
  employeeId: string;
  employeeName: string;
  hours: number;
};
type ShiftWiseData = {
  shift: string;
  hours: number;
  count: number;
};

const EmployeeOvertimeAnalytics = () => {
  const { overtimeRequests, getAllEmployees } = useOvertime()
  // Using useMemo instead of state for monthlyData to prevent flickering
  const [employees, setEmployees] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  
  // Use a ref to track if the component is mounted to prevent state updates after unmount
  const isMounted = React.useRef(true);
  
  // Fetch employees only once when the component mounts
  useEffect(() => {
    // Set up the mounted ref
    isMounted.current = true;
    
    const fetchEmployees = async () => {
      if (!isMounted.current) return;
      
      try {
        setLoading(true);
        // Add a small delay to reduce flickering during initial load
        await new Promise(resolve => setTimeout(resolve, 100));
        
        if (!isMounted.current) return;
        const fetchedEmployees = await getAllEmployees();
        
        if (!isMounted.current) return;
        setEmployees(fetchedEmployees || []);
      } catch (error) {
        console.error("Error fetching employees:", error);
        if (isMounted.current) {
          setEmployees([]);
        }
      } finally {
        if (isMounted.current) {
          setLoading(false);
        }
      }
    };
    
    fetchEmployees();
    
    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted.current = false;
    };
  }, [getAllEmployees]); // Added getAllEmployees as a dependency
  
  // Use the overtimeRequests directly from the context instead of calling getAllRequests
  // Memoize the filtered requests to prevent unnecessary recalculations
  const approvedRequests = useMemo(() => {
    return overtimeRequests.filter(req => req.status === 'approved');
  }, [overtimeRequests])
  
  // Calculate day-wise overtime hours per employee
  const dayWiseData = approvedRequests.reduce((acc, req) => {
    const date = req.date
    const employeeId = req.employeeId
    const employeeName = req.employeeName || "Unknown"
    const hours = req.hours
    
    const key = `${date}_${employeeId}`
    
    if (!acc[key]) {
      acc[key] = {
        date,
        employeeId,
        employeeName,
        hours: 0
      }
    }
    
    acc[key].hours += hours
    return acc
  }, {} as Record<string, DayWiseData>)
  
  const dayWiseOvertimeData = Object.values(dayWiseData).sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  )
  
  // Calculate monthly totals by employee - memoize this calculation
  const monthlyData = useMemo(() => {
    // Skip calculation if still loading or no data
    if (loading || !approvedRequests.length) {
      return [];
    }
    
    // Use a memoized calculation instead of an effect
    const monthlyTotals = approvedRequests.reduce((acc, req) => {
      if (!req.date) return acc
      
      const date = new Date(req.date)
      const month = date.toLocaleString('default', { month: 'short' })
      const employeeId = req.employeeId
      
      // Find employee name in our loaded employees array
      const employeeObj = employees.find(e => e.id === employeeId)
      const employeeName = req.employeeName || (employeeObj ? employeeObj.name : "Unknown")
      
      if (!acc[employeeId]) {
        acc[employeeId] = {
          employeeId,
          employeeName,
          totalHours: 0,
          months: {}
        }
      }
      
      if (!acc[employeeId].months[month]) {
        acc[employeeId].months[month] = 0
      }
      
      acc[employeeId].months[month] += req.hours
      acc[employeeId].totalHours += req.hours
      
      return acc
    }, {} as Record<string, EmployeeMonthlyData>)
    
    // Convert to array format for rendering
    return Object.values(monthlyTotals)
      .sort((a, b) => b.totalHours - a.totalHours);
  }, [approvedRequests, employees, loading]); // Dependencies remain the same
  
  // Calculate shift-wise distribution
  const employeeShifts = employees.reduce((acc, emp) => {
    if (emp.id && emp.shift) {
      acc[emp.id] = emp.shift
    }
    return acc
  }, {} as Record<string, string>)
  
  const shiftWiseData = approvedRequests.reduce((acc, req) => {
    const shift = employeeShifts[req.employeeId] || 'Unspecified'
    
    if (!acc[shift]) {
      acc[shift] = {
        shift,
        hours: 0,
        count: 0
      }
    }
    
    acc[shift].hours += req.hours
    acc[shift].count += 1
    return acc
  }, {} as Record<string, ShiftWiseData>)
  
  const shiftDistributionData = Object.values(shiftWiseData)
  
  if (loading) {
    return <div className="p-4 text-center">Loading employee data...</div>
  }
  
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Day-wise overtime hours */}
        <Card>
          <CardHeader>
            <CardTitle>Day-wise Overtime Hours</CardTitle>
            <CardDescription>Recent overtime hours by employee and date</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead className="text-right">Hours</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dayWiseOvertimeData.length > 0 ? (
                    dayWiseOvertimeData.slice(0, 100).map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{item.date}</TableCell>
                        <TableCell>{item.employeeName}</TableCell>
                        <TableCell className="text-right">{item.hours}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center">No data available</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        
        {/* Shift-wise distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Shift-wise Distribution</CardTitle>
            <CardDescription>Overtime hours by shift</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={shiftDistributionData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="shift" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="hours" name="Hours" fill="#8884d8" />
                  <Bar dataKey="count" name="Requests" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly employee totals */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Employee Totals</CardTitle>
          <CardDescription>
            Cumulative overtime hours per employee
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-96 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Total Hours</TableHead>
                  <TableHead>Monthly Breakdown</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlyData.length > 0 ? (
                  monthlyData.map((employee, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{employee.employeeName}</TableCell>
                      <TableCell>{employee.totalHours.toFixed(1)}</TableCell>
                      <TableCell>
                        {Object.entries(employee.months).map(([month, hours]) => (
                          <span key={month} className="inline-block mr-3">
                            {month}: {(hours as number).toFixed(1)}h
                          </span>
                        ))}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center">No data available</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default EmployeeOvertimeAnalytics
