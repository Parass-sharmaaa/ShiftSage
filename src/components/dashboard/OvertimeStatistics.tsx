
import { memo, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { OvertimeTrend } from "@/types"
import { Skeleton } from "@/components/ui/skeleton"
import { format, parseISO, startOfMonth, endOfMonth, eachMonthOfInterval, addMonths } from "date-fns"

interface OvertimeStatisticsProps {
  data: OvertimeTrend[]
  isLoading?: boolean
}

const OvertimeStatistics = memo(function OvertimeStatistics({ data, isLoading = false }: OvertimeStatisticsProps) {
  // Generate consistent monthly data with memoization
  const chartData = useMemo(() => {
    const now = new Date()
    const sixMonthsAgo = addMonths(now, -5)
    
    const months = eachMonthOfInterval({
      start: startOfMonth(sixMonthsAgo),
      end: endOfMonth(now)
    })
    
    return months.map(month => {
      const monthStr = format(month, "MMM")
      const existingData = data.find(d => {
        const date = parseISO(d.date)
        return format(date, "MMM") === monthStr
      })
      
      return {
        date: monthStr,
        hours: existingData ? existingData.hours : 0
      }
    })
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
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis 
                  tickFormatter={(value) => `${value}h`}
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  formatter={(value) => [`${value} hours`, 'Overtime']}
                  labelFormatter={(label) => `Month: ${label}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="hours" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ fill: "#3b82f6", r: 4 }}
                  activeDot={{ r: 6 }}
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
