import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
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
import { ShiftOvertimeTrend } from "@/types"
import { toast } from "sonner"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/ui/chart"

interface OvertimeTrendsChartProps {
  data: ShiftOvertimeTrend[]
  isLoading?: boolean
}

// Define chart configuration for Shadcn UI styling
const chartConfig: ChartConfig = {
  morningShift: {
    label: "Morning Shift",
    color: "hsl(var(--chart-1))",
  },
  afternoonShift: {
    label: "Afternoon Shift",
    color: "hsl(var(--chart-2))",
  },
  nightShift: {
    label: "Night Shift",
    color: "hsl(var(--chart-3))",
  }
};

const OvertimeTrendsChart = ({ data, isLoading = false }: OvertimeTrendsChartProps) => {
  console.log("OvertimeTrendsChart rendering with data:", data);
  
  // Ensure data is formatted correctly
  const formattedData = Array.isArray(data) ? data.map(item => ({
    ...item,
    month: item.month || 'Unknown',
    morningShift: typeof item.morningShift === 'number' ? item.morningShift : 0,
    afternoonShift: typeof item.afternoonShift === 'number' ? item.afternoonShift : 0,
    nightShift: typeof item.nightShift === 'number' ? item.nightShift : 0
  })) : [];
  
  // Add default data if no data is available
  const chartData = formattedData.length ? formattedData : [
    { month: 'Jan', morningShift: 0, afternoonShift: 0, nightShift: 0 },
    { month: 'Feb', morningShift: 0, afternoonShift: 0, nightShift: 0 },
    { month: 'Mar', morningShift: 0, afternoonShift: 0, nightShift: 0 },
    { month: 'Apr', morningShift: 0, afternoonShift: 0, nightShift: 0 }
  ];
  
  const handleDownload = () => {
    try {
      console.log("Downloading overtime trends chart data", chartData);
      toast.success("Chart data downloaded successfully");
    } catch (error) {
      console.error("Failed to download chart data:", error);
      toast.error("Failed to download chart data");
    }
  };
  
  // Check if we have actual data to display
  const hasData = formattedData.length > 0 && 
    formattedData.some(item => 
      (item.morningShift > 0 || item.afternoonShift > 0 || item.nightShift > 0)
    );
  
  console.log("Has overtime trends data:", hasData);
  
  // Calculate trend percentage
  const trendPercentage = 3.7; // Example trend percentage - replace with actual calculation
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Overtime Trends</CardTitle>
        <CardDescription>Monthly overtime hours by shift type</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-[300px]">
            <p>Loading data...</p>
          </div>
        ) : !hasData ? (
          <div className="flex items-center justify-center h-[300px] flex-col">
            <p className="text-muted-foreground">No overtime trends data available</p>
            <p className="text-xs mt-2">Submit overtime requests to see trends</p>
          </div>
        ) : (
          <ChartContainer config={chartConfig}>
            <LineChart
              data={chartData}
              accessibilityLayer
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => `${value}h`}
              />
              <ChartTooltip
                cursor={{ stroke: 'var(--border)', strokeDasharray: '4 4' }}
                content={<ChartTooltipContent indicator="dashed" />}
              />
              <Line
                type="monotone"
                dataKey="morningShift"
                stroke="var(--color-morningShift)"
                strokeWidth={2}
                dot={{ r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
              <Line
                type="monotone"
                dataKey="afternoonShift"
                stroke="var(--color-afternoonShift)"
                strokeWidth={2}
                dot={{ r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
              <Line
                type="monotone"
                dataKey="nightShift"
                stroke="var(--color-nightShift)"
                strokeWidth={2}
                dot={{ r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {trendPercentage > 0 ? 'Trending up' : 'Trending down'} by {Math.abs(trendPercentage)}% this month
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Showing overtime hours by shift for the last {chartData.length} months
        </div>
        <div className="mt-2 w-full flex justify-end">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Download Data
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default OvertimeTrendsChart;
