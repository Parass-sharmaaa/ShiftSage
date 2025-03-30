
import { useState, useEffect } from "react"
import { useOvertime } from "@/contexts/OvertimeContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Tooltip, Legend } from "recharts"
import { Skeleton } from "@/components/ui/skeleton"

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A569BD', '#5DADE2', '#58D68D'];

const Analytics = () => {
  const { 
    getOvertimeByDepartment, 
    getOvertimeTrend,
    loading, 
    error 
  } = useOvertime()
  const [activeTab, setActiveTab] = useState("departments")
  const [chartsReady, setChartsReady] = useState(false)
  
  const overtimeByDepartment = getOvertimeByDepartment()
  const overtimeTrend = getOvertimeTrend()
  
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
        <h1 className="text-2xl font-bold tracking-tight">Company Analytics</h1>
        <p className="text-muted-foreground">
          Overview of overtime metrics across all departments
        </p>
      </div>
      
      <Tabs defaultValue="departments" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="departments">Department Analysis</TabsTrigger>
          <TabsTrigger value="trends">Overtime Trends</TabsTrigger>
        </TabsList>
        
        <TabsContent value="departments" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-semibold">Overtime by Department</CardTitle>
              <CardDescription>Distribution of overtime hours across departments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] w-full">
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
                      <BarChart 
                        data={overtimeByDepartment} 
                        margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                        barSize={60}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                        <XAxis 
                          dataKey="department" 
                          tick={{ fontSize: 12 }} 
                          height={60} 
                          tickLine={false}
                          axisLine={{ stroke: '#E5E7EB', strokeWidth: 1 }}
                        />
                        <YAxis 
                          tickLine={false}
                          axisLine={{ stroke: '#E5E7EB', strokeWidth: 1 }}
                          tick={{ fontSize: 12 }}
                        />
                        <ChartTooltip 
                          content={
                            <ChartTooltipContent
                              formatter={(value) => {
                                return [`${value} hours`, 'Overtime'];
                              }}
                            />
                          }
                        />
                        <Bar 
                          dataKey="hours" 
                          fill="#3b82f6" 
                          radius={[4, 4, 0, 0]} 
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                )}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-semibold">Department Overtime Distribution</CardTitle>
              <CardDescription>Percentage of total overtime by department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] w-full">
                {!chartsReady ? (
                  <div className="flex items-center justify-center h-full">
                    <Skeleton className="h-full w-full rounded-md" />
                  </div>
                ) : (
                  <ChartContainer
                    config={{
                      percentage: { color: "#8b5cf6" }
                    }}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                        <Pie
                          data={overtimeByDepartment}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={120}
                          fill="#8884d8"
                          dataKey="percentage"
                          nameKey="department"
                          label={({ department, percentage }) => {
                            // Handle the percentage formatting safely
                            const percentValue = typeof percentage === 'number' ? `${percentage.toFixed(1)}%` : '0.0%';
                            return `${department}`;
                          }}
                        >
                          {overtimeByDepartment.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <ChartTooltip
                          content={
                            <ChartTooltipContent
                              labelFormatter={(label) => `${label}`}
                              formatter={(value) => {
                                // Safely handle the value formatting
                                if (typeof value === 'number') {
                                  return [`${value.toFixed(1)}%`, 'Percentage'];
                                }
                                return [`${value}%`, 'Percentage'];
                              }}
                            />
                          }
                        />
                        <Legend 
                          layout="horizontal" 
                          verticalAlign="bottom" 
                          align="center"
                          margin={{ top: 20 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-semibold">Company-wide Overtime Trends</CardTitle>
              <CardDescription>Weekly overtime hours trend across all departments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] w-full">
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
                      <LineChart 
                        data={overtimeTrend} 
                        margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis 
                          dataKey="date" 
                          tick={{ fontSize: 12 }} 
                          height={60} 
                          tickLine={false}
                          axisLine={{ stroke: '#E5E7EB', strokeWidth: 1 }}
                        />
                        <YAxis 
                          tickLine={false}
                          axisLine={{ stroke: '#E5E7EB', strokeWidth: 1 }}
                          tick={{ fontSize: 12 }}
                        />
                        <ChartTooltip
                          content={
                            <ChartTooltipContent
                              formatter={(value) => [`${value} hours`, "Overtime"]}
                            />
                          }
                        />
                        <Legend 
                          verticalAlign="top" 
                          height={36}
                          wrapperStyle={{ paddingTop: 10 }} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="hours" 
                          stroke="#3b82f6" 
                          strokeWidth={2}
                          activeDot={{ r: 8 }} 
                          name="Overtime Hours"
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

export default Analytics
