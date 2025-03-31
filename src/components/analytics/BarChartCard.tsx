
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from "recharts"
import { OvertimeByDepartment } from "@/types"

interface BarChartCardProps {
  data: OvertimeByDepartment[]
  isLoading: boolean
}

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
                hours: { color: "#3b82f6" }
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={data} 
                  margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
                  barSize={60}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis 
                    dataKey="department" 
                    tick={{ fontSize: 12 }} 
                    height={70} 
                    tickLine={false}
                    angle={-45}
                    textAnchor="end"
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
  )
}

export default BarChartCard
