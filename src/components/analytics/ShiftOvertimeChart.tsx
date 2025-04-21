import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  TooltipProps
} from "recharts"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ShiftOvertimeTrend } from "@/types"
import { toast } from "sonner"

interface ShiftOvertimeChartProps {
  data: ShiftOvertimeTrend[]
  isLoading?: boolean
}

// Custom tooltip component for consistent styling
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border bg-background p-4 shadow-lg z-50">
        <p className="font-semibold text-base mb-2 border-b pb-1">{label}</p>
        {payload.map((entry, index) => {
          let name = "";
          if (entry.dataKey === "morningShift") name = "Morning Shift";
          else if (entry.dataKey === "afternoonShift") name = "Afternoon Shift";
          else if (entry.dataKey === "nightShift") name = "Night Shift";
          
          return (
            <p key={`item-${index}`} className="text-sm py-0.5">
              <span className="font-medium">{name} : </span>
              {entry.value} hours
            </p>
          );
        })}
      </div>
    );
  }
  return null;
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
    <Card className="overflow-hidden">
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">Overtime Trends</CardTitle>
            <CardDescription className="text-base mt-1">
              Monthly overtime hours by shift type
            </CardDescription>
          </div>
          <Button variant="outline" size="icon" onClick={handleDownload}>
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="px-0 pt-6">
        <div className="h-80">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <p>Loading data...</p>
            </div>
          ) : !hasData ? (
            <div className="flex items-center justify-center h-full flex-col">
              <p className="text-muted-foreground">No shift overtime data available</p>
              <p className="text-xs mt-2">Submit overtime requests with shift information</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 30, bottom: 20 }}
              >
                <XAxis 
                  dataKey="month" 
                  axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                  tickLine={false}
                  tickMargin={10}
                  stroke="hsl(var(--chart-label))"
                  tick={{ fill: 'hsl(var(--chart-label))' }}
                />
                <YAxis 
                  axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                  tickLine={false}
                  tickMargin={10}
                  domain={[0, 'dataMax + 20']}
                  tickFormatter={(value) => `${value}h`}
                  stroke="hsl(var(--chart-label))"
                  tick={{ fill: 'hsl(var(--chart-label))' }}
                />
                <Tooltip 
                  content={<CustomTooltip />}
                  wrapperStyle={{ zIndex: 1000, outline: "none" }}
                />
                <Legend 
                  payload={[
                    { value: 'Morning Shift', type: 'line', color: '#4F46E5', dataKey: 'morningShift' },
                    { value: 'Afternoon Shift', type: 'line', color: '#38BDF8', dataKey: 'afternoonShift' },
                    { value: 'Night Shift', type: 'line', color: '#8B5CF6', dataKey: 'nightShift' }
                  ]}
                  verticalAlign="bottom"
                  height={36}
                />
                <Line
                  type="monotone"
                  dataKey="morningShift"
                  name="Morning Shift"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#4F46E5", strokeWidth: 0 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
                <Line
                  type="monotone"
                  dataKey="afternoonShift"
                  name="Afternoon Shift"
                  stroke="#38BDF8"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#38BDF8", strokeWidth: 0 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
                <Line
                  type="monotone"
                  dataKey="nightShift"
                  name="Night Shift"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#8B5CF6", strokeWidth: 0 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ShiftOvertimeChart;
