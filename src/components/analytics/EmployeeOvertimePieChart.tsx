import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PieChart, Pie, Cell, Label } from "recharts"
import { OvertimeRequest } from "@/types"
import PieChartCenterLabel from "./PieChartCenterLabel"
import { 
  processEmployeeOvertimeData, 
  calculateTotalOvertimeHours,
  calculateTotalApprovedRequests,
  OVERTIME_CHART_COLORS,
  createChartConfig,
  EmployeeOvertimeData
} from "@/utils/employeeOvertimeUtils"

interface EmployeeOvertimePieChartProps {
  data: OvertimeRequest[]
  isLoading: boolean
  onEmployeeSelect: (employeeName: string | null) => void
  selectedEmployee: string | null
}

const EmployeeOvertimePieChart = ({ 
  data, 
  isLoading, 
  onEmployeeSelect,
  selectedEmployee
}: EmployeeOvertimePieChartProps) => {
  // Process data to group overtime hours by employee
  const employeeOvertimeData = processEmployeeOvertimeData(data)
  
  // Calculate totals
  const totalOvertimeHours = calculateTotalOvertimeHours(employeeOvertimeData)
  const totalApprovedRequests = calculateTotalApprovedRequests(employeeOvertimeData)
  
  const handlePieClick = (data: EmployeeOvertimeData) => {
    // If the currently selected employee is clicked again, deselect them
    if (selectedEmployee === data.name) {
      onEmployeeSelect(null)
    } else {
      onEmployeeSelect(data.name)
    }
  }

  // Create chart config object for applying colors
  const chartConfig = createChartConfig(employeeOvertimeData) as Record<string, { label: string; color?: string; theme: { light: string; dark: string } }>
  
  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="items-center pb-2">
        <CardTitle className="text-xl font-semibold">Employee Overtime Distribution</CardTitle>
        <CardDescription>Percentage of total overtime by employee</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <div className="mx-auto aspect-square max-h-[400px]">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Skeleton className="h-full w-full rounded-md" />
            </div>
          ) : (
            <ChartContainer
              config={chartConfig}
              className="mx-auto aspect-square"
              width="100%"
              height={400}
            >
              <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <Pie
                    data={employeeOvertimeData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={140}
                    paddingAngle={2}
                    onClick={handlePieClick}
                    isAnimationActive={true}
                    activeIndex={employeeOvertimeData.findIndex(d => d.name === selectedEmployee)}
                    activeShape={(props) => {
                      const { fill } = props;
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
                        fill={OVERTIME_CHART_COLORS[index % OVERTIME_CHART_COLORS.length]}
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
                      content={(props) => (
                        <PieChartCenterLabel 
                          viewBox={props.viewBox} 
                          totalApprovedRequests={totalApprovedRequests} 
                        />
                      )}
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
                            
                            const color = entry.payload.fill || entry.color;
                            const isActive = selectedEmployee === entry.payload.name;
                            
                            return (
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-2 mb-1">
                                  <div 
                                    className="h-3 w-3 rounded-sm"
                                    style={{ backgroundColor: color }}
                                  />
                                  <span className={`font-medium ${isActive ? 'font-bold' : ''}`}>
                                    {entry.payload.name}
                                  </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                  <span className="text-muted-foreground">Hours:</span>
                                  <span className="font-mono font-medium tabular-nums text-foreground">{value} ({percentage})</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                  <span className="text-muted-foreground">Requests:</span>
                                  <span className="font-mono font-medium tabular-nums text-foreground">{requests}</span>
                                </div>
                              </div>
                            );
                          }
                          return value;
                        }}
                      />
                    }
                    wrapperStyle={{ outline: 'none' }}
                  />
                </PieChart>
            </ChartContainer>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <ChartFooter 
          selectedEmployee={selectedEmployee} 
          onEmployeeSelect={onEmployeeSelect} 
        />
      </CardFooter>
    </Card>
  )
}


// Extracted footer component
const ChartFooter = ({ 
  selectedEmployee, 
  onEmployeeSelect 
}: { 
  selectedEmployee: string | null
  onEmployeeSelect: (employee: string | null) => void
}) => {
  if (selectedEmployee) {
    return (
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
    )
  }
  
  return (
    <CardFooter className="flex-col gap-2 text-sm pt-4 pb-4">
      <div className="leading-none text-muted-foreground">
        Click on a segment to filter by employee
      </div>
    </CardFooter>
  )
}

export default EmployeeOvertimePieChart
