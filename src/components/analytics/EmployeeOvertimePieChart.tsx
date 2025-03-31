
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from "recharts"
import { OvertimeRequest } from "@/types"
import { TrendingUp } from "lucide-react"

interface EmployeeOvertimePieChartProps {
  data: OvertimeRequest[]
  isLoading: boolean
  onEmployeeSelect: (employeeName: string | null) => void
  selectedEmployee: string | null
}

// Define modern, visually appealing colors that match the reference image
const COLORS = [
  'hsl(174, 42%, 50%)',   // Teal green
  'hsl(14, 65%, 65%)',    // Coral/salmon
  'hsl(204, 35%, 25%)',   // Dark navy blue
  'hsl(33, 60%, 75%)',    // Tan/sand color
  'hsl(49, 55%, 65%)'     // Gold/yellow
];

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
        existingEmployee.requests += 1
      } else {
        acc.push({ 
          name: request.employeeName, 
          hours: request.hours,
          requests: 1,
          value: request.hours // for recharts compatibility
        })
      }
    }
    return acc
  }, [] as { name: string, hours: number, requests: number, value: number }[])
  
  // Sort employee data by hours (descending)
  employeeOvertimeData.sort((a, b) => b.hours - a.hours)
  
  // Calculate total approved overtime hours and requests
  const totalOvertimeHours = employeeOvertimeData.reduce((sum, item) => sum + item.hours, 0)
  const totalApprovedRequests = employeeOvertimeData.reduce((sum, item) => sum + item.requests, 0)
  
  const handlePieClick = (data: any, index: number) => {
    // If the currently selected employee is clicked again, deselect them
    if (selectedEmployee === data.name) {
      onEmployeeSelect(null)
    } else {
      onEmployeeSelect(data.name)
    }
  }

  // Create chart config object for applying colors
  const chartConfig = employeeOvertimeData.reduce((config, employee, index) => {
    const key = employee.name.replace(/\s+/g, '_').toLowerCase()
    config[key] = {
      label: employee.name,
      color: COLORS[index % COLORS.length]
    }
    return config
  }, { hours: { label: "Overtime Hours" } })
  
  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="items-center pb-2">
        <CardTitle className="text-xl font-semibold">Employee Overtime Distribution</CardTitle>
        <CardDescription>Percentage of total overtime by employee</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <div className="mx-auto aspect-square max-h-[300px]">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Skeleton className="h-full w-full rounded-md" />
            </div>
          ) : (
            <ChartContainer
              config={chartConfig}
              className="mx-auto aspect-square"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <Pie
                    data={employeeOvertimeData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    onClick={handlePieClick}
                    isAnimationActive={true}
                    activeIndex={employeeOvertimeData.findIndex(d => d.name === selectedEmployee)}
                    activeShape={(props) => {
                      const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
                      return (
                        <g>
                          <path
                            d={props.arc}
                            fill={fill}
                            stroke="#fff"
                            strokeWidth={2}
                            style={{
                              filter: 'drop-shadow(0px 0px 4px rgba(0,0,0,0.2))'
                            }}
                          />
                        </g>
                      );
                    }}
                  >
                    {employeeOvertimeData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]}
                        strokeWidth={selectedEmployee && entry.name === selectedEmployee ? 2 : 0}
                        stroke="#fff"
                        style={{ 
                          filter: selectedEmployee && entry.name === selectedEmployee 
                            ? 'drop-shadow(0 0 5px rgba(0,0,0,0.3))' 
                            : 'none'
                        }}
                      />
                    ))}
                    <Label
                      content={({ viewBox }) => {
                        if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                          return (
                            <text
                              x={viewBox.cx}
                              y={viewBox.cy}
                              textAnchor="middle"
                              dominantBaseline="middle"
                            >
                              <tspan
                                x={viewBox.cx}
                                y={viewBox.cy}
                                className="fill-foreground text-3xl font-bold"
                              >
                                {totalApprovedRequests}
                              </tspan>
                              <tspan
                                x={viewBox.cx}
                                y={(viewBox.cy || 0) + 24}
                                className="fill-muted-foreground text-sm"
                              >
                                Approved Requests
                              </tspan>
                            </text>
                          );
                        }
                        return null;
                      }}
                    />
                  </Pie>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value, name, entry) => {
                          if (typeof value === 'number' && entry && entry.payload) {
                            const percentage = totalOvertimeHours > 0 
                              ? `${((value / totalOvertimeHours) * 100).toFixed(1)}%` 
                              : '0%';
                            const requests = entry.payload.requests || 0;
                            return [
                              `${value} hours (${percentage})`, 
                              `${requests} request${requests !== 1 ? 's' : ''}`
                            ];
                          }
                          return [`${value} hours`, 'Overtime'];
                        }}
                      />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          )}
        </div>
      </CardContent>
      {selectedEmployee ? (
        <CardFooter className="flex-col gap-2 text-sm pt-4 pb-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onEmployeeSelect(null)}
          >
            Reset Selection
          </Button>
          <div className="leading-none text-muted-foreground">
            Showing overtime data for {selectedEmployee}
          </div>
        </CardFooter>
      ) : (
        <CardFooter className="flex-col gap-2 text-sm pt-4 pb-4">
          <div className="leading-none text-muted-foreground">
            Click on a segment to filter by employee
          </div>
        </CardFooter>
      )}
    </Card>
  )
}

export default EmployeeOvertimePieChart
