import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, TooltipProps } from "recharts"
import { OvertimeByDepartment } from "@/types"

interface BarChartCardProps {
  data: OvertimeByDepartment[]
  isLoading: boolean
}

// Custom tooltip component for consistent styling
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

const BarChartCard = ({ data, isLoading }: BarChartCardProps) => {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-semibold">Overtime by Department</CardTitle>
        <CardDescription>Distribution of overtime hours across departments</CardDescription>
      </CardHeader>
      <CardContent className="pb-10">
        <div className="h-[350px] w-full">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Skeleton className="h-full w-full rounded-md" />
            </div>
          ) : (
            <ChartContainer
              config={{
                hours: { color: "hsl(var(--chart-blue))" }
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={data} 
                  margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
                  barSize={60}
                >
                  <XAxis 
                    dataKey="department" 
                    tick={{ fontSize: 12, fill: 'hsl(var(--chart-label))' }} 
                    height={70} 
                    tickLine={false}
                    angle={-45}
                    textAnchor="end"
                    axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                  />
                  <YAxis 
                    tickLine={false}
                    axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                    tick={{ fontSize: 12, fill: 'hsl(var(--chart-label))' }}
                  />
                  <Tooltip 
                    content={<CustomTooltip />}
                    cursor={{ fill: 'hsl(var(--chart-label)/0.1)' }}
                    wrapperStyle={{ zIndex: 1000, outline: "none" }}
                  />
                  <Bar 
                    dataKey="hours" 
                    fill="hsl(var(--chart-blue))" 
                    radius={[4, 4, 0, 0]} 
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default BarChartCard
