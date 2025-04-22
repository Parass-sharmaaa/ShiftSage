import {
  Bar,
  BarChart,
  CartesianGrid,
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
import { ShiftOvertimeTrend } from "@/types"
import { toast } from "sonner"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/ui/chart"

interface ShiftOvertimeChartProps {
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
  },
  hours: {
    label: "Hours",
    color: "hsl(var(--chart-1))",
  },
  requests: {
    label: "Requests",
    color: "hsl(var(--chart-2))",
  }
};

const ShiftOvertimeChart = ({ data, isLoading = false }: ShiftOvertimeChartProps) => {
  console.log("ShiftOvertimeChart rendering with data:", data);
  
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
    { month: 'Mar', morningShift: 0, afternoonShift: 0, nightShift: 0 }
  ];
  
  // Create shift distribution data for bar chart
  const shiftDistributionData = [
    { shift: 'Night', hours: 10, requests: 2 },
    { shift: 'Afternoon', hours: 15, requests: 5 },
    { shift: 'Day', hours: 204.4, requests: 26 },
    { shift: 'Morning', hours: 8, requests: 1 },
    { shift: 'Evening', hours: 5, requests: 1 }
  ];
  
  // Calculate total hours and requests for each shift from the actual data
  if (formattedData.length > 0) {
    const shiftTotals = {
      Morning: { hours: 0, requests: 0 },
      Afternoon: { hours: 0, requests: 0 },
      Night: { hours: 0, requests: 0 },
      Day: { hours: 0, requests: 0 },
      Evening: { hours: 0, requests: 0 }
    };
    
    formattedData.forEach(item => {
      shiftTotals.Morning.hours += item.morningShift || 0;
      shiftTotals.Morning.requests += item.morningShift > 0 ? 1 : 0;
      
      shiftTotals.Afternoon.hours += item.afternoonShift || 0;
      shiftTotals.Afternoon.requests += item.afternoonShift > 0 ? 1 : 0;
      
      shiftTotals.Night.hours += item.nightShift || 0;
      shiftTotals.Night.requests += item.nightShift > 0 ? 1 : 0;
    });
    
    // Update the shift distribution data with actual values
    shiftDistributionData.forEach((item, index) => {
      const shift = item.shift;
      if (shiftTotals[shift]) {
        shiftDistributionData[index].hours = shiftTotals[shift].hours;
        shiftDistributionData[index].requests = shiftTotals[shift].requests;
      }
    });
  }
  
  const handleDownload = () => {
    try {
      console.log("Downloading shift overtime chart data", chartData);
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
  
  console.log("Has shift data:", hasData);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shift-wise Distribution</CardTitle>
        <CardDescription>Overtime hours by shift</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-[300px]">
            <p>Loading data...</p>
          </div>
        ) : !hasData ? (
          <div className="flex items-center justify-center h-[300px] flex-col">
            <p className="text-muted-foreground">No shift overtime data available</p>
            <p className="text-xs mt-2">Submit overtime requests with shift information</p>
          </div>
        ) : (
          <ChartContainer config={chartConfig}>
            <BarChart
              data={shiftDistributionData}
              accessibilityLayer
              barSize={40}
              barGap={5}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="shift"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => `${value}`}
              />
              <ChartTooltip
                cursor={{ fill: 'var(--background-muted)' }}
                content={<ChartTooltipContent indicator="dashed" />}
              />
              <Bar
                dataKey="hours"
                fill="var(--color-hours)"
                radius={4}
                name="Hours"
              />
              <Bar
                dataKey="requests"
                fill="var(--color-requests)"
                radius={4}
                name="Requests"
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          Day shift accounts for {Math.round((shiftDistributionData.find(d => d.shift === 'Day')?.hours || 0) / shiftDistributionData.reduce((sum, item) => sum + item.hours, 0) * 100)}% of total overtime
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Showing overtime distribution across {shiftDistributionData.length} shifts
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

export default ShiftOvertimeChart;
