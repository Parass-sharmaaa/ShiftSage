
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from "recharts"
import { OvertimeByDepartment } from "@/types"
import { Skeleton } from "@/components/ui/skeleton"

interface DepartmentOverviewProps {
  data: OvertimeByDepartment[]
  isLoading?: boolean
}

const DepartmentOverview = ({ data, isLoading = false }: DepartmentOverviewProps) => {
  const [chartData, setChartData] = useState<any[]>([])
  
  useEffect(() => {
    if (data && data.length > 0) {
      // Sort data by hours (descending)
      const sortedData = [...data].sort((a, b) => b.hours - a.hours)
      setChartData(sortedData)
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
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" />
                <YAxis 
                  dataKey="department" 
                  type="category" 
                  width={100}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  formatter={(value) => [`${value} hours`, 'Overtime']}
                  labelFormatter={(label) => `Department: ${label}`}
                />
                <Bar 
                  dataKey="hours" 
                  fill="#3b82f6" 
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
