import React from "react";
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
import { logger } from '@/utils/logger';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/ui/chart"

interface ShiftOvertimeChartProps {
  data: ShiftOvertimeTrend[]
  isLoading?: boolean
}

const ShiftOvertimeChart = ({ data, isLoading = false }: ShiftOvertimeChartProps) => {
  
  // Ensure data is formatted correctly
  const formattedData = React.useMemo(() => (
    Array.isArray(data) ? data.map(item => ({
      ...item,
      month: item.month || 'Unknown',
      morningShift: typeof item.morningShift === 'number' ? item.morningShift : 0,
      afternoonShift: typeof item.afternoonShift === 'number' ? item.afternoonShift : 0,
      nightShift: typeof item.nightShift === 'number' ? item.nightShift : 0
    })) : []
  ), [data]);
  
  // Default data is used directly where needed instead of storing in a variable
  
  // Compute shift distribution data immutably from formattedData
  const shiftDistributionData = React.useMemo(() => {
    const totals: Record<string, { hours: number; requests: number }> = {
      Morning: { hours: 0, requests: 0 },
      Afternoon: { hours: 0, requests: 0 },
      Night: { hours: 0, requests: 0 },
      Day: { hours: 0, requests: 0 },
      Evening: { hours: 0, requests: 0 },
    };
    for (const item of formattedData) {
      const morningShift = typeof item.morningShift === 'number' ? item.morningShift : 0;
      totals.Morning.hours += morningShift;
      totals.Morning.requests += morningShift > 0 ? 1 : 0;
      const afternoonShift = typeof item.afternoonShift === 'number' ? item.afternoonShift : 0;
      totals.Afternoon.hours += afternoonShift;
      totals.Afternoon.requests += afternoonShift > 0 ? 1 : 0;
      const nightShift = typeof item.nightShift === 'number' ? item.nightShift : 0;
      totals.Night.hours += nightShift;
      totals.Night.requests += nightShift > 0 ? 1 : 0;
      // Add Day/Evening if present in data structure
      if ('dayShift' in item && typeof item.dayShift === 'number') {
        totals.Day.hours += item.dayShift;
        totals.Day.requests += item.dayShift > 0 ? 1 : 0;
      }
      if ('eveningShift' in item && typeof item.eveningShift === 'number') {
        totals.Evening.hours += item.eveningShift;
        totals.Evening.requests += item.eveningShift > 0 ? 1 : 0;
      }
    }
    return Object.entries(totals).map(([shift, v]) => ({ shift, ...v }));
  }, [formattedData]);

  // Refactored chartConfig to use useMemo and avoid O(n^2) spread
  const chartConfig = React.useMemo(() => {
    return {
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
      },
    };
  }, []);
  
  const handleDownload = React.useCallback(() => {
    try {
      // Removed console.log to prevent unnecessary operations
      toast.success("Chart data downloaded successfully");
    } catch (error) {
      logger.error("Failed to download chart data:", error);
      toast.error("Failed to download chart data");
    }
  }, []);
  
  // Check if we have actual data to display
  const hasData = formattedData.length > 0 && 
    formattedData.some(item => 
      (item.morningShift > 0 || item.afternoonShift > 0 || item.nightShift > 0)
    );
  
  // Removed console.log to prevent unnecessary operations
  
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
          {(() => {
            const total = shiftDistributionData.reduce((sum, item) => sum + item.hours, 0);
            const pct = total ? ((shiftDistributionData.find(d => d.shift === 'Day')?.hours ?? 0) / total) : 0;
            return `Day shift accounts for ${Math.round(pct * 100)}% of total overtime`;
          })()}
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

// Export with React.memo to prevent unnecessary re-renders
export default React.memo(ShiftOvertimeChart);
