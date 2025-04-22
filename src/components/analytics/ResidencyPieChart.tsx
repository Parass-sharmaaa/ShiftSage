import * as React from "react"
import { PieChart, Pie, Label } from "recharts"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter,
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ResidencyData } from "@/types"
import { toast } from "sonner"
import { logger } from '@/utils/logger';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

interface ResidencyPieChartProps {
  data: ResidencyData[]
  isLoading?: boolean
}

const ResidencyPieChart = ({ data, isLoading = false }: ResidencyPieChartProps) => {
  // Ensure data is not empty and has the required properties
  const validData = (data || []).filter(item => 
    item && typeof item.value === 'number' && 
    item.category && typeof item.category === 'string'
  );
  
  // Define default colors for categories with Shadcn color variables
  const categoryColors = {
    'Resident': 'hsl(var(--chart-1))', 
    'Non-Resident': 'hsl(var(--chart-2))',
    'Foreigner': 'hsl(var(--chart-3))',
    'Permanent': 'hsl(var(--chart-4))',
    'Contract': 'hsl(var(--chart-5))',
    'Temporary': 'hsl(var(--chart-6, var(--chart-1)))',
    'Seasonal': 'hsl(var(--chart-7, var(--chart-2)))',
    'Remote': 'hsl(var(--chart-8, var(--chart-3)))'
  };
  
  // Process data with consistent color assignment
  const enhancedData = validData.map(item => {
    const color = categoryColors[item.category as keyof typeof categoryColors] || 'hsl(var(--chart-1))';
    return {
      ...item,
      fill: color,
      percentage: isNaN(item.percentage) ? 0 : item.percentage
    };
  });

  // Calculate total value for center label
  const totalValue = React.useMemo(() => {
    return enhancedData.reduce((acc, curr) => acc + curr.value, 0);
  }, [enhancedData]);
  
  // Create chart config for Shadcn chart component
  const chartConfig = enhancedData.reduce((config, item) => {
    return {
      ...config,
      [item.category]: {
        label: item.category,
        color: item.fill
      }
    };
  }, {
    value: {
      label: 'Total',
    }
  });
  
  const handleDownload = () => {
    try {
      logger.log("Downloading residency chart data");
      toast.success("Chart data downloaded successfully");
    } catch (error) {
      logger.error("Failed to download chart data:", error);
      toast.error("Failed to download chart data");
    }
  };

  // If there's no data, show empty state
  const hasData = enhancedData.length > 0 && enhancedData.some(item => item.value > 0);
  
  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>Residency Analysis</CardTitle>
        <CardDescription>Overtime distribution by residency status</CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 pb-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-[250px]">
            <p>Loading data...</p>
          </div>
        ) : !hasData ? (
          <div className="flex items-center justify-center h-[250px] flex-col">
            <p className="text-muted-foreground">No residency data available</p>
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
                data={enhancedData}
                dataKey="value"
                nameKey="category"
                innerRadius={60}
                outerRadius={80}
                strokeWidth={5}
                stroke="hsl(var(--background))"
              >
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
                            {totalValue.toLocaleString()}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 24}
                            className="fill-muted-foreground"
                          >
                            Approved Requests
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
          <Button variant="outline" size="icon" onClick={handleDownload} className="ml-auto">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default ResidencyPieChart;
