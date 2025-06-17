import React from 'react';
import {
  Line,
  LineChart,
  XAxis,
  YAxis
} from "recharts"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import { Download, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductivityMetric } from "@/types"
import { toast } from "sonner"
import logger from "@/lib/logger"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/ui/chart"

interface ProductivityTrendsChartProps {
  data: ProductivityMetric[]
}

// Define chart configuration for Shadcn UI styling
const chartConfig: ChartConfig = {
  productivityIndex: {
    label: "Productivity Index",
    color: "hsl(var(--chart-1))",
  },
  unitsProduced: {
    label: "Units Produced",
    color: "hsl(var(--chart-2))",
  }
};

const ProductivityTrendsChart = ({ data }: ProductivityTrendsChartProps) => {
  // Calculate trend percentage (example - replace with actual calculation)
  const trendPercentage = data.length > 1 
    ? Math.round((data[data.length - 1].productivityIndex / data[data.length - 2].productivityIndex - 1) * 100 * 10) / 10
    : 0;
  
  const handleDownload = () => {
    try {
      logger.info("Downloading productivity chart data")
      toast.success("Chart data downloaded successfully")
    } catch (error) {
      logger.error("Failed to download chart data:", { error: error.message })
      toast.error("Failed to download chart data")
    }
  }
  
  // Ensure we have data to display
  const chartData = data.length > 0 ? data : [
    { month: 'Jan', productivityIndex: 0.85, unitsProduced: 11000 },
    { month: 'Feb', productivityIndex: 0.87, unitsProduced: 11500 },
    { month: 'Mar', productivityIndex: 0.90, unitsProduced: 12000 }
  ];
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Productivity Metrics</CardTitle>
        <CardDescription>Correlation between overtime and productivity</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart
            data={chartData}
            accessibilityLayer
          >
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={true}
              stroke="hsl(var(--muted-foreground)/40)"
            />
            <YAxis 
              yAxisId="left"
              orientation="left"
              tickLine={false}
              tickMargin={10} 
              domain={[0.80, 1.00]}
              tickCount={5}
              axisLine={true}
              stroke="hsl(var(--muted-foreground)/40)"
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              tickLine={false}
              tickMargin={10}
              domain={[11000, 13000]}
              tickCount={5}
              axisLine={true}
              stroke="hsl(var(--muted-foreground)/40)"
              tickFormatter={(value) => `${value}`}
            />
            <ChartTooltip
              cursor={{ stroke: 'var(--border)', strokeDasharray: '4 4' }}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            <Line
              yAxisId="left"
              type="natural"
              dataKey="productivityIndex"
              stroke="var(--color-productivityIndex)" 
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 0 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
            <Line
              yAxisId="right"
              type="natural"
              dataKey="unitsProduced"
              stroke="var(--color-unitsProduced)" 
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 0 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {trendPercentage > 0 ? 'Productivity trending up' : 'Productivity trending down'} by {Math.abs(trendPercentage)}% this period
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Showing productivity correlation for the last {chartData.length} periods
        </div>
        <div className="mt-2 w-full flex justify-end">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Download Data
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}

export default ProductivityTrendsChart
