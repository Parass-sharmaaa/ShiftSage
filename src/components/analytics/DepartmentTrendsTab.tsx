import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { LineChart, Line, XAxis, YAxis, Tooltip, TooltipProps } from "recharts"
import { OvertimeTrend } from "@/types"

interface DepartmentTrendsTabProps {
  overtimeTrend: OvertimeTrend[]
  chartsReady: boolean
}

// Custom tooltip component for consistent styling
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border bg-background p-4 shadow-lg z-50">
        <p className="font-semibold text-base mb-2 border-b pb-1">{label}</p>
        <p className="text-sm py-0.5">
          <span className="font-medium">Overtime : </span>
          {payload[0].value} hours
        </p>
      </div>
    );
  }
  return null;
};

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
                hours: {
                  color: "hsl(var(--chart-purple))",
                  theme: { light: "#a78bfa", dark: "#7c3aed" }
                }
              }}
              width="100%"
              height={300}
            >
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
                  <Tooltip
                    content={<CustomTooltip />}
                    wrapperStyle={{ zIndex: 1000, outline: "none" }}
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
            </ChartContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default DepartmentTrendsTab
