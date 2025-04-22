import * as React from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { PieChart, Pie, Cell, Label } from "recharts"
import { OvertimeByDepartment } from "@/types"
import { TrendingUp } from "lucide-react"

interface PieChartCardProps {
  data: OvertimeByDepartment[]
  isLoading: boolean
  title?: string
  description?: string
}

// Define chart colors using Shadcn CSS variables
const CHART_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(var(--chart-6, var(--chart-1)))',
  'hsl(var(--chart-7, var(--chart-2)))',
  'hsl(var(--chart-8, var(--chart-3)))'
];

const PieChartCard = ({ 
  data, 
  isLoading, 
  title = "Department Overtime Distribution",
  description = "Percentage of total overtime by department"
}: PieChartCardProps) => {
  // Calculate total percentage for center label (should sum to 100)
  const totalPercentage = React.useMemo(() => {
    return data.reduce((acc, curr) => acc + (curr.percentage || 0), 0);
  }, [data]);
  
  // Create chart config for Shadcn chart component
  const chartConfig = data.reduce((config, item, index) => {
    return {
      ...config,
      [item.department]: {
        label: item.department,
        color: CHART_COLORS[index % CHART_COLORS.length]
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
                data={data}
                dataKey="percentage"
                nameKey="department"
                innerRadius={60}
                outerRadius={80}
                strokeWidth={5}
                stroke="hsl(var(--background))"
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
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
                            {totalPercentage.toFixed(0)}%
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 24}
                            className="fill-muted-foreground"
                          >
                            Total Overtime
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
          {data.length > 0 && (
            <>
              Overtime trending by department <TrendingUp className="h-4 w-4" />
            </>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}

export default PieChartCard
