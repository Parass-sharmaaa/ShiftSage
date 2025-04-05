
import { memo, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { OvertimeTrend } from "@/types"
import { Skeleton } from "@/components/ui/skeleton"
import { format, parseISO, startOfMonth, endOfMonth, eachMonthOfInterval, addMonths } from "date-fns"
import { toast } from "sonner"

interface OvertimeStatisticsProps {
  data: OvertimeTrend[]
  isLoading?: boolean
}

const OvertimeStatistics = memo(function OvertimeStatistics({ data, isLoading = false }: OvertimeStatisticsProps) {
  // Generate consistent monthly data with memoization
  const chartData = useMemo(() => {
    try {
      const now = new Date()
      const sixMonthsAgo = addMonths(now, -5)
      
      const months = eachMonthOfInterval({
        start: startOfMonth(sixMonthsAgo),
        end: endOfMonth(now)
      })
      
      return months.map(month => {
        try {
          const monthStr = format(month, "MMM")
          const existingData = data.find(d => {
            try {
              const date = parseISO(d.date)
              return format(date, "MMM") === monthStr
            } catch (parseError) {
              console.error(`Error parsing date ${d.date}:`, parseError)
              return false
            }
          })
          
          return {
            date: monthStr,
            hours: existingData ? existingData.hours : 0
          }
        } catch (monthError) {
          console.error("Error processing month data:", monthError)
          return { date: "Error", hours: 0 }
        }
      })
    } catch (error) {
      console.error("Error generating chart data:", error)
      toast.error("Failed to generate overtime statistics")
      return []
    }
  }, [data]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">Overtime Statistics</CardTitle>
        <CardDescription>Monthly overtime trends</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-60 w-full">
          {isLoading ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
              >
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12, fill: 'hsl(var(--chart-label))' }}
                  tickLine={false}
                  axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                  stroke="hsl(var(--chart-label))"
                />
                <YAxis 
                  tickFormatter={(value) => `${value}h`}
                  tickLine={false}
                  axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                  tick={{ fontSize: 12, fill: 'hsl(var(--chart-label))' }}
                  stroke="hsl(var(--chart-label))"
                />
                <Tooltip 
                  formatter={(value) => [`${value} hours`, 'Overtime']}
                  labelFormatter={(label) => `Month: ${label}`}
                  contentStyle={{ 
                    backgroundColor: "var(--background)",
                    color: "hsl(var(--chart-label))",
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                  }}
                  labelStyle={{ color: "hsl(var(--chart-label))" }}
                  itemStyle={{ color: "hsl(var(--chart-label))" }}
                />
                <Line 
                  type="monotone" 
                  dataKey="hours" 
                  stroke="hsl(var(--chart-blue))" 
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--chart-blue))", r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
});

export default OvertimeStatistics
