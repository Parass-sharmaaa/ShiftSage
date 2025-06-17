import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { ChartContainer, ChartConfig, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { OvertimeByDepartment } from "@/types"
import { TrendingUp } from "lucide-react"

interface BarChartCardProps {
  data: OvertimeByDepartment[]
  isLoading: boolean
}

// Define chart configuration for Shadcn UI styling
const chartConfig: ChartConfig = {
  hours: {
    label: "Overtime Hours",
    color: "hsl(var(--chart-1))",
  }
};

const BarChartCard = ({ data, isLoading }: BarChartCardProps) => {
  // Calculate trend percentage (example - replace with actual calculation)
  const trendPercentage = data.length > 0 
    ? Math.round((data[data.length - 1].hours / (data.length > 1 ? data[data.length - 2].hours : data[data.length - 1].hours) - 1) * 100 * 10) / 10
    : 0;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Overtime by Department</CardTitle>
        <CardDescription>Distribution of overtime hours across departments</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-[300px]">
            <Skeleton className="h-full w-full rounded-md" />
          </div>
        ) : (
          <ChartContainer config={chartConfig}>
            <BarChart 
              data={data}
              accessibilityLayer
              barSize={40}
            >
              <XAxis
                dataKey="department"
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
                cursor={{ fill: 'var(--background-muted)' }}
                content={<ChartTooltipContent indicator="dashed" />}
              />
              <Bar 
                dataKey="hours" 
                fill="var(--color-hours)" 
                radius={4} 
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {trendPercentage > 0 ? 'Trending up' : 'Trending down'} by {Math.abs(trendPercentage)}% this month
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Showing overtime distribution across {data.length} departments
        </div>
      </CardFooter>
    </Card>
  )
}

export default BarChartCard
