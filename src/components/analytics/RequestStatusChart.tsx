import * as React from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { PieChart, Pie, Cell, Label } from "recharts"
import { TrendingUp } from "lucide-react"

interface RequestStatusChartProps {
  statusData: Array<{ name: string; value: number }>
  isLoading: boolean
  title?: string
  description?: string
}

const RequestStatusChart = ({ 
  statusData, 
  isLoading, 
  title = "Request Status Distribution",
  description = "Breakdown of request status"
}: RequestStatusChartProps) => {
  // Memoize statusColors to prevent it from changing on every render
  const statusColors = React.useMemo(() => ({
    'Approved': 'hsl(var(--chart-1))',
    'Pending': 'hsl(var(--chart-2))',
    'Rejected': 'hsl(var(--chart-3))'
  }), []);
  
  // Calculate total for center label
  const totalRequests = React.useMemo(() => {
    return statusData.reduce((acc, curr) => acc + curr.value, 0);
  }, [statusData]);
  
  // Create chart config for Shadcn chart component (useMemo, O(n) complexity)
  const chartConfig = React.useMemo(() => {
    const cfg: Record<string, { label: string; color: string }> = {
      value: { label: 'Total', color: 'hsl(var(--chart-4))' },
    };
    for (const item of statusData) {
      cfg[item.name.toLowerCase()] = {
        label: item.name,
        color: statusColors[item.name as keyof typeof statusColors] || 'hsl(var(--chart-4))',
      };
    }
    return cfg;
  }, [statusData, statusColors]);

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 pb-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-[250px]">
            <Skeleton className="h-[200px] w-full rounded-md" />
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[250px]"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={80}
                strokeWidth={5}
                stroke="hsl(var(--background))"
              >
                {statusData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={statusColors[entry.name as keyof typeof statusColors] || 'hsl(var(--chart-4))'}
                  />
                ))}
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                      return (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy}
                            className="fill-foreground text-3xl font-bold"
                          >
                            {totalRequests.toLocaleString()}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy + 20}
                            className="fill-muted-foreground text-xs"
                          >
                            total requests
                          </tspan>
                        </text>
                      );
                    }
                    return null;
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>
        )}
      </CardContent>
      
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {statusData.find(d => d.name === 'Approved')?.value || 0} approved requests
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          {Math.round(((statusData.find(d => d.name === 'Approved')?.value || 0) / (totalRequests || 1)) * 100)}% approval rate
        </div>
      </CardFooter>
    </Card>
  )
}

// Export with React.memo to prevent unnecessary re-renders
export default React.memo(RequestStatusChart)
