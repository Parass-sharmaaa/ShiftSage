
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

// Custom tooltip component for consistent styling
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border bg-background p-4 shadow-lg z-50">
        <p className="font-semibold text-base mb-2 border-b pb-1">Month: {label}</p>
        <p className="text-sm py-0.5">
          <span className="font-medium">Overtime : </span>
          {payload[0].value} hours
        </p>
      </div>
    );
  }
  return null;
};

const OvertimeStatistics = memo(function OvertimeStatistics({ data, isLoading = false }: OvertimeStatisticsProps) {
  console.log("OvertimeStatistics rendering with data:", data);

  // Memoize the sorted data to prevent unnecessary re-calculations
  const chartData = useMemo(() => {
    try {
      const now = new Date()
      const sixMonthsAgo = addMonths(now, -5)
      
      const months = eachMonthOfInterval({
        start: startOfMonth(sixMonthsAgo),
        end: endOfMonth(now)
      })
      
      console.log("Processing months:", months.map(m => format(m, "MMM")));
      
      const formattedData = months.map(month => {
        try {
          const monthStr = format(month, "MMM")
          let existingData = null;
          
          if (Array.isArray(data)) {
            existingData = data.find(d => {
              try {
                // Handle both date string and Date object formats
                let date;
                if (typeof d.date === 'string') {
                  date = parseISO(d.date);
                  console.log(`Parsed date string "${d.date}" to:`, format(date, "MMM"));
                } else if (d.date && typeof d.date === 'object') {
                  // Check if it has a Date-like interface by safely checking for the valueOf method
                  if (typeof (d.date as any).valueOf === 'function') {
                    date = new Date((d.date as any).valueOf());
                  } else {
                    // If it doesn't have valueOf but is still an object, try to create a date
                    date = new Date(d.date as any);
                  }
                  console.log(`Processed object date to:`, format(date, "MMM"));
                } else {
                  // If date is not a string or object, compare directly
                  console.log(`Direct comparison: "${d.date}" vs "${monthStr}"`);
                  return d.date === monthStr;
                }
                
                // Compare the month strings
                const dateMonth = format(date, "MMM");
                const matches = dateMonth === monthStr;
                if (matches) {
                  console.log(`Found match for ${monthStr} with hours: ${d.hours}`);
                }
                return matches;
              } catch (parseError) {
                console.error(`Error parsing date ${d.date}:`, parseError)
                return false
              }
            });
          }
          
          return {
            date: monthStr,
            hours: existingData ? existingData.hours : 0
          }
        } catch (monthError) {
          console.error("Error processing month data:", monthError)
          return { date: "Error", hours: 0 }
        }
      })
      
      console.log("Final chart data:", formattedData);
      return formattedData;
    } catch (error) {
      console.error("Error generating chart data:", error)
      toast.error("Failed to generate overtime statistics")
      return []
    }
  }, [data]);
  
  // Check if we have any data with hours > 0
  const hasData = chartData.some(item => item.hours > 0);
  console.log("Has data:", hasData);
  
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
          ) : !hasData ? (
            <div className="flex items-center justify-center h-full flex-col">
              <p className="text-muted-foreground">No overtime data available</p>
              <p className="text-xs mt-2">Submit overtime requests to see trends here</p>
            </div>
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
                  content={<CustomTooltip />} 
                  wrapperStyle={{ zIndex: 1000, outline: "none" }}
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
