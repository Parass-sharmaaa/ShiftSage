
import { useState } from "react"
import { useOvertime } from "@/contexts/OvertimeContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Tooltip, Legend } from "recharts"

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A569BD', '#5DADE2', '#58D68D'];

const Analytics = () => {
  const { 
    getOvertimeByDepartment, 
    getOvertimeTrend,
    loading, 
    error 
  } = useOvertime()
  const [activeTab, setActiveTab] = useState("departments")
  
  const overtimeByDepartment = getOvertimeByDepartment()
  const overtimeTrend = getOvertimeTrend()
  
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
        <h1 className="text-2xl font-bold tracking-tight">Company Analytics</h1>
        <p className="text-muted-foreground">
          Overview of overtime metrics across all departments
        </p>
      </div>
      
      <Tabs defaultValue="departments" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="departments">Department Analysis</TabsTrigger>
          <TabsTrigger value="trends">Overtime Trends</TabsTrigger>
        </TabsList>
        
        <TabsContent value="departments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Overtime by Department</CardTitle>
              <CardDescription>Distribution of overtime hours across departments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ChartContainer
                  config={{
                    hours: { color: "#3b82f6" }
                  }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overtimeByDepartment}>
                      <XAxis dataKey="department" />
                      <YAxis />
                      <ChartTooltip 
                        content={
                          <ChartTooltipContent
                            formatter={(value, name) => [`${value} hours`, name]}
                          />
                        }
                      />
                      <Bar dataKey="hours" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Department Overtime Distribution</CardTitle>
              <CardDescription>Percentage of total overtime by department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ChartContainer
                  config={{
                    percentage: { color: "#8b5cf6" }
                  }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={overtimeByDepartment}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="percentage"
                        nameKey="department"
                        label={({ department, percentage }) => {
                          // Handle the percentage formatting safely
                          const percentValue = typeof percentage === 'number' ? percentage.toFixed(1) : '0.0';
                          return `${department}: ${percentValue}%`;
                        }}
                      >
                        {overtimeByDepartment.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            labelFormatter={(label) => `Department: ${label}`}
                            formatter={(value) => {
                              // Safely handle the value formatting
                              const formattedValue = typeof value === 'number' ? `${value.toFixed(1)}%` : `${value}%`;
                              return [formattedValue, 'Percentage'];
                            }}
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
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Company-wide Overtime Trends</CardTitle>
              <CardDescription>Weekly overtime hours trend across all departments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ChartContainer
                  config={{
                    hours: { color: "#8b5cf6" }
                  }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={overtimeTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            formatter={(value) => [`${value} hours`, "Overtime"]}
                          />
                        }
                      />
                      <Legend />
                      <Line type="monotone" dataKey="hours" stroke="#8b5cf6" activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Analytics
