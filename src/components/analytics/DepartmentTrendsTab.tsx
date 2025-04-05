
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { OvertimeTrend } from "@/types"

interface DepartmentTrendsTabProps {
  overtimeTrend: OvertimeTrend[]
  chartsReady: boolean
}

const DepartmentTrendsTab = ({ 
  overtimeTrend, 
  chartsReady 
}: DepartmentTrendsTabProps) => {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Overtime Trends</CardTitle>
        <CardDescription>Weekly overtime hours trend</CardDescription>
      </CardHeader>
      <CardContent className="pb-10">
        <div className="h-[350px] w-full">
          {!chartsReady ? (
            <div className="flex items-center justify-center h-full">
              <Skeleton className="h-full w-full rounded-md" />
            </div>
          ) : (
            <ChartContainer
              config={{
                hours: { color: "hsl(var(--chart-purple))" }
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={overtimeTrend} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                  <XAxis 
                    dataKey="date" 
                    tick={{ fill: 'hsl(var(--chart-label))', fontSize: 12 }}
                    axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: 'hsl(var(--chart-label))', fontSize: 12 }}
                    axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                    tickLine={false}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => [`${value} hours`, "Overtime"]}
                      />
                    }
                  />
                  <Line 
                    type="monotone" 
                    dataKey="hours" 
                    stroke="hsl(var(--chart-purple))" 
                    strokeWidth={2}
                    activeDot={{ r: 8, fill: "hsl(var(--chart-purple))" }} 
                    dot={{ fill: "hsl(var(--chart-purple))", r: 4, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default DepartmentTrendsTab
