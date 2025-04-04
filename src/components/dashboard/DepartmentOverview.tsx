
import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"
import { OvertimeByDepartment } from "@/types"
import { Skeleton } from "@/components/ui/skeleton"

interface DepartmentOverviewProps {
  data: OvertimeByDepartment[]
  isLoading?: boolean
}

const DepartmentOverview = ({ data, isLoading = false }: DepartmentOverviewProps) => {
  // Memoize the sorted data to prevent unnecessary re-calculations
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return []
    // Sort data by hours (descending)
    return [...data].sort((a, b) => b.hours - a.hours)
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
                {/* Removed CartesianGrid for better dark mode readability */}
                <XAxis 
                  type="number" 
                  axisLine={{ stroke: '#666' }}
                  tickLine={false}
                  stroke="#888"
                />
                <YAxis 
                  dataKey="department" 
                  type="category" 
                  width={100}
                  tick={{ fontSize: 12 }}
                  axisLine={{ stroke: '#666' }}
                  tickLine={false}
                  stroke="#888"
                />
                <Tooltip 
                  formatter={(value) => [`${value} hours`, 'Overtime']}
                  labelFormatter={(label) => `Department: ${label}`}
                  contentStyle={{ 
                    backgroundColor: "var(--background)",
                    color: "var(--foreground)",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                  }}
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
