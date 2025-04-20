import { useState, useEffect } from "react"
import { useOvertime } from "@/contexts/overtime"
import { useAuth } from "@/contexts/auth"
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
  const { getAllRequests, getAllEmployees } = useOvertime()
  const [monthlyData, setMonthlyData] = useState<EmployeeMonthlyData[]>([])
  const [employees, setEmployees] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  
  // Fetch employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true)
        const fetchedEmployees = await getAllEmployees()
        setEmployees(fetchedEmployees || [])
      } catch (error) {
        console.error("Error fetching employees:", error)
        setEmployees([])
      } finally {
        setLoading(false)
      }
    }
    
    fetchEmployees()
  }, [getAllEmployees])
  
  const allRequests = getAllRequests()
  
  // Get approved requests
  const approvedRequests = allRequests.filter(req => req.status === 'approved')
  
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
  
  // Calculate monthly totals by employee
  useEffect(() => {
    if (!approvedRequests.length || loading) return
    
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
    const employeeMonthlyData = Object.values(monthlyTotals)
      .sort((a, b) => b.totalHours - a.totalHours)
    
    setMonthlyData(employeeMonthlyData)
  }, [approvedRequests, employees, loading])
  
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
              <ResponsiveContainer width="100%" height="100%">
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
