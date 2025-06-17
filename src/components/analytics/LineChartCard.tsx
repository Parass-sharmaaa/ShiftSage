import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { ChartContainer, ChartConfig, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { LineChart, Line, XAxis, YAxis } from "recharts"
import { OvertimeTrend } from "@/types"
import { TrendingUp } from "lucide-react"

interface LineChartCardProps {
  data: OvertimeTrend[]
  isLoading: boolean
}

// Define chart configuration for Shadcn UI styling
const chartConfig: ChartConfig = {
  hours: {
    label: "Overtime Hours",
    color: "hsl(var(--chart-1))",
  }
};

const LineChartCard = ({ data, isLoading }: LineChartCardProps) => {
  // Calculate trend percentage (example - replace with actual calculation)
  const trendPercentage = data.length > 1 
    ? Math.round((data[data.length - 1].hours / data[data.length - 2].hours - 1) * 100 * 10) / 10
    : 0;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Company-wide Overtime Trends</CardTitle>
        <CardDescription>Weekly overtime hours trend across all departments</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-[300px]">
            <Skeleton className="h-full w-full rounded-md" />
          </div>
        ) : (
          <ChartContainer config={chartConfig}>
            <LineChart 
              data={data}
              accessibilityLayer
            >
              <XAxis
                dataKey="date"
                tickLine={false}
                tickMargin={10}
                axisLine={true}
                stroke="hsl(var(--muted-foreground)/40)"
                angle={-45}
                textAnchor="end"
                height={70}
              />
              <YAxis
                tickLine={false}
                tickMargin={10}
                axisLine={true}
                stroke="hsl(var(--muted-foreground)/40)"
                tickFormatter={(value) => `${value}h`}
              />
              <ChartTooltip
                cursor={{ stroke: 'var(--border)', strokeDasharray: '4 4' }}
                content={<ChartTooltipContent indicator="dashed" />}
              />
              <Line 
                type="natural" 
                dataKey="hours" 
                stroke="var(--color-hours)" 
                strokeWidth={2}
                activeDot={{ r: 6, strokeWidth: 0 }} 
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
                      fill="var(--color-hours)"
                      strokeWidth={0}
                    />
                  );
                }}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {trendPercentage > 0 ? 'Trending up' : 'Trending down'} by {Math.abs(trendPercentage)}% this period
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Showing overtime trends for the last {data.length} periods
        </div>
      </CardFooter>
    </Card>
  )
}

export default LineChartCard
