import { memo, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { OvertimeTrend } from "@/types"
import { Skeleton } from "@/components/ui/skeleton"
import { eachMonthOfInterval, startOfMonth, endOfMonth, addMonths, format } from "date-fns"
import { toast } from "sonner"
import logger from '@/lib/logger'

interface OvertimeStatisticsProps {
  data: OvertimeTrend[]
  isLoading?: boolean
}

// Custom tooltip component for consistent styling
import { TooltipProps } from "recharts"
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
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
  logger.debug("OvertimeStatistics rendering with data", { data });

  // Memoize the sorted data to prevent unnecessary re-calculations
  const chartData = useMemo(() => {
    try {
      const now = new Date()
      const sixMonthsAgo = addMonths(now, -5)
      
      const months = eachMonthOfInterval({
        start: startOfMonth(sixMonthsAgo),
        end: endOfMonth(now)
      })
      
      logger.debug("Processing months", { months: months.map(m => format(m, "MMM")) });
      
      // Create a map of month abbreviation to hours from the input data
      const monthHoursMap: Record<string, number> = {}
      
      if (Array.isArray(data)) {
        data.forEach(d => {
          if (d && typeof d === 'object') {
            // Get the month abbreviation either from date or name property
            let monthStr = '';
            
            if ('date' in d && d.date) {
              if (typeof d.date === 'string') {
                // If it's already a month abbreviation (e.g., "Jan", "Feb")
                monthStr = d.date;
              }
            } else if ('name' in d && typeof d.name === 'string') {
              monthStr = d.name;
            }
            
            // Get the hours value
            let hours = 0;
            if ('hours' in d && typeof d.hours === 'number') {
              hours = d.hours;
            } else if ('value' in d && typeof d.value === 'number') {
              hours = d.value;
            }
            
            if (monthStr && hours > 0) {
              monthHoursMap[monthStr] = (monthHoursMap[monthStr] || 0) + hours;
              logger.debug(`Added ${hours} hours for month ${monthStr}`);
            }
          }
        });
      }
      
      // Create the chart data from the months array
      const formattedData = months.map(month => {
        const monthStr = format(month, "MMM");
        return {
          date: monthStr,
          hours: monthHoursMap[monthStr] || 0
        };
      });
      
      logger.debug("Final chart data:", { formattedData });
      return formattedData;
    } catch (error) {
      logger.error("Error generating chart data:", error)
      toast.error("Failed to generate overtime statistics")
      return []
    }
  }, [data]);
  
  // Check if we have any data with hours > 0
  const hasData = chartData.some(item => item.hours > 0);
  logger.debug("Has data:", { hasData });
  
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
                  type="natural" 
                  dataKey="hours" 
                  stroke="hsl(var(--chart-blue))" 
                  strokeWidth={2}
                  dot={(props: { cx?: number; cy?: number; payload?: { hours: number } }) => {
                    // Hide dots when value is zero or very small
                    if (props.payload && (props.payload.hours === 0 || props.payload.hours < 0.1)) {
                      return null;
                    }
                    return (
                      <circle
                        cx={props.cx}
                        cy={props.cy}
                        r={4}
                        fill="hsl(var(--chart-blue))"
                        strokeWidth={0}
                      />
                    );
                  }}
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
