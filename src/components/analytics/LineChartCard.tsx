
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Legend, TooltipProps } from "recharts"
import { OvertimeTrend } from "@/types"

interface LineChartCardProps {
  data: OvertimeTrend[]
  isLoading: boolean
}

// Custom tooltip component for consistent styling
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border/50 bg-card/95 p-3 shadow-lg backdrop-blur-sm z-50">
        <p className="font-medium text-base mb-1">{label}</p>
        <p className="text-base">
          <span className="font-semibold">Overtime: </span>
          {payload[0].value} hours
        </p>
      </div>
    );
  }
  return null;
};

const LineChartCard = ({ data, isLoading }: LineChartCardProps) => {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-semibold">Company-wide Overtime Trends</CardTitle>
        <CardDescription>Weekly overtime hours trend across all departments</CardDescription>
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
                <LineChart 
                  data={data} 
                  margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
                >
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12, fill: 'var(--foreground)' }} 
                    height={70} 
                    tickLine={false}
                    angle={-45}
                    textAnchor="end"
                    axisLine={{ stroke: 'var(--foreground)' }}
                  />
                  <YAxis 
                    tickLine={false}
                    axisLine={{ stroke: 'var(--foreground)' }}
                    tick={{ fontSize: 12, fill: 'var(--foreground)' }}
                  />
                  <ChartTooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--foreground)', strokeOpacity: 0.2, strokeWidth: 1 }} />
                  <Legend 
                    verticalAlign="top" 
                    height={36}
                    wrapperStyle={{ paddingTop: 10, paddingBottom: 10 }} 
                    formatter={(value) => {
                      try {
                        return <span style={{ color: 'var(--foreground)' }}>{value}</span>;
                      } catch (error) {
                        console.error("Error rendering legend item:", error);
                        return <span>{value}</span>;
                      }
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="hours" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    activeDot={{ r: 8, fill: "#3b82f6", strokeWidth: 0 }} 
                    name="Overtime Hours"
                    dot={{ fill: "#3b82f6", r: 4, strokeWidth: 0 }}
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

export default LineChartCard
