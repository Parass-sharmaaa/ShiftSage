
import { useState, useEffect } from "react"
import { useOvertime } from "@/contexts/OvertimeContext"
import { useAuth } from "@/contexts/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Tooltip, Legend } from "recharts"
import { Skeleton } from "@/components/ui/skeleton"

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A569BD', '#5DADE2', '#58D68D'];

const DepartmentAnalytics = () => {
  const { user } = useAuth()
  const { 
    getDepartmentRequests, 
    getOvertimeByDepartment, 
    getOvertimeTrend,
    loading, 
    error 
  } = useOvertime()
  const [activeTab, setActiveTab] = useState("overview")
  const [chartsReady, setChartsReady] = useState(false)
  
  if (!user) return null
  
  const departmentRequests = getDepartmentRequests()
  const overtimeByDepartment = getOvertimeByDepartment()
  const overtimeTrend = getOvertimeTrend()
  
  const approvedRequests = departmentRequests.filter(req => req.status === 'approved')
  const rejectedRequests = departmentRequests.filter(req => req.status === 'rejected')
  const pendingRequests = departmentRequests.filter(req => req.status === 'pending')
  
  const statusData = [
    { name: 'Approved', value: approvedRequests.length },
    { name: 'Rejected', value: rejectedRequests.length },
    { name: 'Pending', value: pendingRequests.length }
  ]
  
  const employeeOvertimeData = departmentRequests.reduce((acc, request) => {
    if (request.status === 'approved') {
      const existingEmployee = acc.find(e => e.name === request.employeeName)
      if (existingEmployee) {
        existingEmployee.hours += request.hours
      } else {
        acc.push({ 
          name: request.employeeName, 
          hours: request.hours 
        })
      }
    }
    return acc
  }, [] as { name: string, hours: number }[])
  
  // Sort employee data by hours (descending)
  employeeOvertimeData.sort((a, b) => b.hours - a.hours)
  
  // Simulate a delay to ensure charts render properly
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        setChartsReady(true)
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [loading])
  
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error}. Please try refreshing the page.
        </AlertDescription>
      </Alert>
    )
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Department Analytics</h1>
        <p className="text-muted-foreground">
          Overview of overtime metrics for {user.department}
        </p>
      </div>
      
      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employee Analysis</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Overtime Requests</CardTitle>
                <CardDescription>For {user.department} department</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{departmentRequests.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Approved Hours</CardTitle>
                <CardDescription>Approved overtime hours</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {approvedRequests.reduce((sum, req) => sum + req.hours, 0).toFixed(1)}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                <CardDescription>Awaiting approval</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-amber-600">{pendingRequests.length}</div>
              </CardContent>
            </Card>
          </div>
          
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Request Status Distribution</CardTitle>
              <CardDescription>Breakdown of request status for {user.department}</CardDescription>
            </CardHeader>
            <CardContent className="pb-6">
              <div className="h-[350px] w-full">
                {!chartsReady ? (
                  <div className="flex items-center justify-center h-full">
                    <Skeleton className="h-full w-full rounded-md" />
                  </div>
                ) : (
                  <ChartContainer
                    config={{
                      approved: { color: "#22c55e" },
                      pending: { color: "#eab308" },
                      rejected: { color: "#ef4444" }
                    }}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                        <Pie
                          data={statusData}
                          cx="50%"
                          cy="45%"
                          labelLine={false}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) => {
                            const percentValue = typeof percent === 'number' ? (percent * 100).toFixed(0) : '0';
                            return `${name}: ${percentValue}%`;
                          }}
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <ChartTooltip
                          content={
                            <ChartTooltipContent
                              labelKey="name"
                              formatter={(value, name) => [`${value} requests`, name]}
                            />
                          }
                        />
                        <ChartLegend
                          content={
                            <ChartLegendContent className="mt-6" />
                          }
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="employees" className="space-y-6">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Employee Overtime Hours</CardTitle>
              <CardDescription>Total approved overtime hours by employee</CardDescription>
            </CardHeader>
            <CardContent className="pb-6">
              <div className="h-[350px] w-full">
                {!chartsReady ? (
                  <div className="flex items-center justify-center h-full">
                    <Skeleton className="h-full w-full rounded-md" />
                  </div>
                ) : (
                  <ChartContainer
                    config={{
                      hours: { color: "#3b82f6" }
                    }}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={employeeOvertimeData} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} height={60} interval={0} textAnchor="middle" angle={-15} />
                        <YAxis />
                        <ChartTooltip 
                          content={
                            <ChartTooltipContent
                              formatter={(value) => [`${value} hours`, "Overtime"]}
                            />
                          }
                        />
                        <Bar dataKey="hours" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="trends" className="space-y-6">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Overtime Trends</CardTitle>
              <CardDescription>Weekly overtime hours trend</CardDescription>
            </CardHeader>
            <CardContent className="pb-6">
              <div className="h-[350px] w-full">
                {!chartsReady ? (
                  <div className="flex items-center justify-center h-full">
                    <Skeleton className="h-full w-full rounded-md" />
                  </div>
                ) : (
                  <ChartContainer
                    config={{
                      hours: { color: "#8b5cf6" }
                    }}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={overtimeTrend} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} height={60} interval={0} textAnchor="middle" angle={-15} />
                        <YAxis />
                        <ChartTooltip
                          content={
                            <ChartTooltipContent
                              formatter={(value) => [`${value} hours`, "Overtime"]}
                            />
                          }
                        />
                        <Legend wrapperStyle={{ paddingTop: 20, paddingBottom: 10 }} />
                        <Line 
                          type="monotone" 
                          dataKey="hours" 
                          stroke="#8b5cf6" 
                          strokeWidth={2}
                          activeDot={{ r: 8 }} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default DepartmentAnalytics
