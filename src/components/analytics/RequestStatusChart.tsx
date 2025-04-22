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
  const statusColors = {
    'Approved': 'hsl(var(--chart-1))',
    'Pending': 'hsl(var(--chart-2))',
    'Rejected': 'hsl(var(--chart-3))'
  };
  
  // Calculate total for center label
  const totalRequests = React.useMemo(() => {
    return statusData.reduce((acc, curr) => acc + curr.value, 0);
  }, [statusData]);
  
  // Create chart config for Shadcn chart component
  const chartConfig = statusData.reduce((config, item) => {
    return {
      ...config,
      [item.name.toLowerCase()]: {
        label: item.name,
        color: statusColors[item.name as keyof typeof statusColors] || 'hsl(var(--chart-4))'
      }
    };
  }, {
    value: {
      label: 'Total',
    }
  });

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
                            y={(viewBox.cy || 0) + 24}
                            className="fill-muted-foreground"
                          >
                            Total Requests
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
      
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 font-medium leading-none">
          {statusData.length > 0 && statusData[0].name === 'Approved' && (
            <>
              Approved requests trending up <TrendingUp className="h-4 w-4" />
            </>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}

export default RequestStatusChart
