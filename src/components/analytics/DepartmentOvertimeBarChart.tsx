import React, { useMemo, useRef } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from '@/components/ui/chart'
import { ExportButton } from '@/components/ui/ExportButton'
import { BarChart3 } from 'lucide-react'
import { format, subDays, isAfter, isBefore, startOfDay } from 'date-fns'
import { toast } from "sonner"
import { exportSecureCSV, type CsvExportConfig } from '@/utils/csvSecurity'

interface DepartmentOvertimeBarChartProps {
  requests: Array<{
    overtime_date?: string
    created_at: string
    department: string
    status: string
    hours?: number
  }>
  title?: string
  isLoading?: boolean
  filters?: {
    timeRange: string
    department: string
    status: string
  }
}

const DepartmentOvertimeBarChart: React.FC<DepartmentOvertimeBarChartProps> = ({ 
  requests, 
  title = "Department Overtime Distribution",
  isLoading = false,
  filters
}) => {
  const componentRef = useRef<HTMLDivElement>(null)

  // Process data to create daily overtime hours by department
  const chartData = useMemo(() => {
    if (!requests || requests.length === 0) return { data: [], departments: [] }

    // Get date range based on filters
    const now = new Date()
    let startDate: Date
    
    switch (filters?.timeRange) {
      case 'week':
        startDate = subDays(now, 7)
        break
      case 'month':
        startDate = subDays(now, 30)
        break
      case 'quarter':
        startDate = subDays(now, 90)
        break
      default:
        startDate = subDays(now, 30) // Default to last 30 days
    }

    // Filter requests by date range and status
    const filteredRequests = requests.filter(req => {
      const reqDate = new Date(req.overtime_date || req.created_at)
      const isInDateRange = isAfter(reqDate, startDate) && isBefore(reqDate, now)
      const matchesDepartment = !filters?.department || filters?.department === 'all' || req.department === filters.department
      const isApproved = req.status === 'approved' // Only count approved overtime
      
      return isInDateRange && matchesDepartment && isApproved
    })

    // Group by date and department
    const dailyData: { [date: string]: { [department: string]: number } } = {}
    const departments = new Set<string>()

    filteredRequests.forEach(req => {
      const date = format(startOfDay(new Date(req.overtime_date || req.created_at)), 'yyyy-MM-dd')
      const dept = req.department as string
      const hours = req.hours || 0

      if (!dailyData[date]) {
        dailyData[date] = {}
      }
      if (!dailyData[date][dept]) {
        dailyData[date][dept] = 0
      }
      dailyData[date][dept] += hours
      departments.add(dept)
    })

    // Convert to chart format
    const result = Object.entries(dailyData)
      .map(([date, deptData]) => ({
        date,
        displayDate: format(new Date(date), 'MMM dd'),
        ...deptData,
        total: Object.values(deptData).reduce((sum, hours) => sum + hours, 0)
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-14) // Show last 14 days to prevent overcrowding

    return { data: result, departments: Array.from(departments) }
  }, [requests, filters])

  // Define colors for departments
  const departmentColors = useMemo(() => [
    '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', 
    '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'
  ], [])

  const chartConfig: ChartConfig = useMemo(() => {
    const config: ChartConfig = {}
    chartData.departments.forEach((dept, index) => {
      config[dept] = {
        label: dept.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        color: departmentColors[index % departmentColors.length]
      }
    })
    return config
  }, [chartData.departments, departmentColors])

  const exportData = useMemo(() => {
    return chartData.data.map(item => {
      const row: Record<string, number | string> = {
        Date: item.displayDate,
        'Total Hours': item.total
      }
      chartData.departments.forEach(dept => {
        row[dept.replace(/_/g, ' ')] = item[dept] || 0
      })
      return row
    })
  }, [chartData])

  if (isLoading) {
    return (
      <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 border-b py-4 px-6">
          <CardTitle className="text-lg font-semibold text-left flex items-center">
            <BarChart3 className="w-4 h-4 mr-2 text-primary" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 pb-4">
          <div className="animate-pulse bg-muted rounded h-80" />
        </CardContent>
      </Card>
    )
  }

  if (!chartData.data || chartData.data.length === 0) {
    return (
      <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 border-b py-4 px-6">
          <CardTitle className="text-lg font-semibold text-left flex items-center">
            <BarChart3 className="w-4 h-4 mr-2 text-primary" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-center h-80 text-center text-muted-foreground">
            <div>
              <p className="text-lg font-medium">No overtime data found</p>
              <p className="text-sm">Data will appear when overtime requests are approved</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <motion.div
      ref={componentRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 border-b py-4 px-6">
          <CardTitle className="text-lg font-semibold text-left flex items-center">
            <BarChart3 className="w-4 h-4 mr-2 text-primary" />
            {title}
          </CardTitle>
          <div className="flex items-center gap-2 ml-auto">
            <ExportButton 
              onClick={() => {
                if (chartData.data.length === 0) return;
                const headers = ['Date', 'Total Hours', ...chartData.departments.map(d => d.replace(/_/g, ' '))];
                const csvData = exportData.map(row => Object.values(row));
                const config: CsvExportConfig = {
                  filename: 'department-overtime-distribution',
                  headers,
                  preventInjection: true
                };
                exportSecureCSV(csvData, config).catch(error => {
                  console.error('Failed to export data:', error);
                  toast.error('Failed to export data');
                });
              }}
              disabled={chartData.data.length === 0}
            />
          </div>
        </CardHeader>
        <CardContent className="pt-4 pb-4">
          <div className="h-80 mt-4">
            <ChartContainer config={chartConfig} className="w-full h-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData.data}
                  margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground))" opacity={0.3} />
                  <XAxis 
                    dataKey="displayDate" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    label={{ value: 'Hours', angle: -90, position: 'insideLeft' }}
                  />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                    formatter={(value: number, name: string) => [
                      `${value.toFixed(1)} hrs`,
                      name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
                    ]}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Legend 
                    wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }}
                    formatter={(value) => value.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  />
                {chartData.departments.map((dept, index) => (
                  <Bar
                    key={dept}
                    dataKey={dept}
                    stackId="overtime"
                    fill={departmentColors[index % departmentColors.length]}
                    radius={index === chartData.departments.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default DepartmentOvertimeBarChart 