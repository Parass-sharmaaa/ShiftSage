
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts"
import { OvertimeRequest } from "@/types"

interface EmployeeOvertimePieChartProps {
  data: OvertimeRequest[]
  isLoading: boolean
  onEmployeeSelect: (employeeName: string | null) => void
  selectedEmployee: string | null
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A569BD', '#5DADE2', '#58D68D'];

const EmployeeOvertimePieChart = ({ 
  data, 
  isLoading, 
  onEmployeeSelect,
  selectedEmployee
}: EmployeeOvertimePieChartProps) => {
  // Process data to group overtime hours by employee
  const employeeOvertimeData = data.reduce((acc, request) => {
    if (request.status === 'approved') {
      const existingEmployee = acc.find(e => e.name === request.employeeName)
      if (existingEmployee) {
        existingEmployee.hours += request.hours
      } else {
        acc.push({ 
          name: request.employeeName, 
          hours: request.hours,
          value: request.hours // for recharts compatibility
        })
      }
    }
    return acc
  }, [] as { name: string, hours: number, value: number }[])
  
  // Sort employee data by hours (descending)
  employeeOvertimeData.sort((a, b) => b.hours - a.hours)
  
  // Calculate total approved overtime hours
  const totalOvertimeHours = employeeOvertimeData.reduce((sum, item) => sum + item.hours, 0)
  
  const handlePieClick = (data: any, index: number) => {
    // If the currently selected employee is clicked again, deselect them
    if (selectedEmployee === data.name) {
      onEmployeeSelect(null)
    } else {
      onEmployeeSelect(data.name)
    }
  }
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-semibold">Employee Overtime Distribution</CardTitle>
        <CardDescription>Percentage of total overtime by employee</CardDescription>
      </CardHeader>
      <CardContent className="pb-6">
        <div className="h-[300px] w-full">
          {isLoading ? (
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
                <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <Pie
                    data={employeeOvertimeData}
                    cx="50%"
                    cy="45%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, value }) => {
                      const percentage = totalOvertimeHours > 0 
                        ? `${((value / totalOvertimeHours) * 100).toFixed(1)}%` 
                        : '0%';
                      return `${name.split(' ')[0]}: ${percentage}`;
                    }}
                    onClick={handlePieClick}
                    isAnimationActive={true}
                    activeIndex={employeeOvertimeData.findIndex(d => d.name === selectedEmployee)}
                    activeShape={(props) => {
                      const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, name, value } = props;
                      return (
                        <g>
                          <path
                            d={`M${cx},${cy}L${props.x},${props.y}`}
                            stroke={fill}
                            fill="none"
                          />
                          {/* Highlight the active slice */}
                          <path
                            d={props.arc}
                            fill={fill}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        </g>
                      );
                    }}
                  >
                    {employeeOvertimeData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]}
                        style={{ filter: selectedEmployee && entry.name === selectedEmployee ? 'drop-shadow(0 0 5px rgba(0,0,0,0.3))' : 'none' }}
                      />
                    ))}
                  </Pie>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        labelFormatter={(label) => `${label}`}
                        formatter={(value) => {
                          if (typeof value === 'number') {
                            const percentage = totalOvertimeHours > 0 
                              ? `${((value / totalOvertimeHours) * 100).toFixed(1)}%` 
                              : '0%';
                            return [`${value} hours (${percentage})`, 'Overtime'];
                          }
                          return [`${value} hours`, 'Overtime'];
                        }}
                      />
                    }
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    wrapperStyle={{ paddingTop: 20, paddingBottom: 10 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          )}
        </div>
      </CardContent>
      {selectedEmployee && (
        <CardFooter className="pt-0 pb-4 flex justify-center">
          <Button 
            variant="outline" 
            onClick={() => onEmployeeSelect(null)}
          >
            Reset Selection
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}

export default EmployeeOvertimePieChart
