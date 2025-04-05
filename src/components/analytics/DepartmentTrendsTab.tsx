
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
                hours: { color: "#8b5cf6" }
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={overtimeTrend} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                  <XAxis 
                    dataKey="date" 
                    tick={{ fill: 'var(--foreground)' }}
                    axisLine={{ stroke: 'var(--foreground)' }}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: 'var(--foreground)' }}
                    axisLine={{ stroke: 'var(--foreground)' }}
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
                    stroke="#8b5cf6" 
                    strokeWidth={2}
                    activeDot={{ r: 8 }} 
                    dot={{ fill: "#8b5cf6", r: 4, strokeWidth: 0 }}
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
