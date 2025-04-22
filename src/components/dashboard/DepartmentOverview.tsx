
import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"
import { OvertimeByDepartment } from "@/types"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"

interface DepartmentOverviewProps {
  data: OvertimeByDepartment[]
  isLoading?: boolean
}

// Custom tooltip component for consistent styling
import { TooltipProps } from "recharts"
import { logger } from '@/utils/logger';;
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border bg-background p-4 shadow-lg z-50">
        <p className="font-semibold text-base mb-2 border-b pb-1">Department: {label}</p>
        <p className="text-sm py-0.5">
          <span className="font-medium">Overtime : </span>
          {payload[0].value} hours
        </p>
      </div>
    );
  }
  return null;
};

const DepartmentOverview = ({ data, isLoading = false }: DepartmentOverviewProps) => {
  // Memoize the sorted data to prevent unnecessary re-calculations
  const chartData = useMemo(() => {
    try {
      if (!data || data.length === 0) return []
      // Sort data by hours (descending)
      return [...data].sort((a, b) => b.hours - a.hours)
    } catch (error) {
      logger.error("Error processing department data:", error)
      toast.error("Failed to process department data")
      return []
    }
  }, [data])
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">Department Overview</CardTitle>
        <CardDescription>Overtime hours by department for the current month</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          {isLoading ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={chartData}
                layout="vertical"
                margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
              >
                <XAxis 
                  type="number" 
                  axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                  tickLine={false}
                  stroke="hsl(var(--chart-label))"
                  tick={{ fill: 'hsl(var(--chart-label))' }}
                />
                <YAxis 
                  dataKey="department" 
                  type="category" 
                  width={100}
                  tick={{ fontSize: 12, fill: 'hsl(var(--chart-label))' }}
                  axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                  tickLine={false}
                  stroke="hsl(var(--chart-label))"
                />
                <Tooltip 
                  content={<CustomTooltip />}
                  cursor={{ fill: 'hsl(var(--chart-label)/0.1)' }}
                  wrapperStyle={{ zIndex: 1000, outline: "none" }}
                />
                <Bar 
                  dataKey="hours" 
                  fill="hsl(var(--chart-blue))" 
                  radius={[0, 4, 4, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default DepartmentOverview
