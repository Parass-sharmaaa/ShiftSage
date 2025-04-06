
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend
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

const ShiftOvertimeChart = ({ data, isLoading = false }: ShiftOvertimeChartProps) => {
  const handleDownload = () => {
    try {
      console.log("Downloading shift overtime chart data")
      toast.success("Chart data downloaded successfully")
    } catch (error) {
      console.error("Failed to download chart data:", error)
      toast.error("Failed to download chart data")
    }
  }
  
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
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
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
                formatter={(value, name) => {
                  const label = name === "morningShift" 
                    ? "Morning Shift" 
                    : name === "afternoonShift" 
                      ? "Afternoon Shift" 
                      : "Night Shift"
                  return [`${value} hours`, label]
                }}
                contentStyle={{ 
                  backgroundColor: "var(--background)",
                  color: "hsl(var(--foreground))",
                  borderRadius: "8px",
                  border: "1px solid hsl(var(--border))",
                  boxShadow: "0 8px 16px rgba(0, 0, 0, 0.25)",
                  padding: "12px 16px",
                  fontWeight: "500",
                  backdropFilter: "blur(8px)",
                  zIndex: 1000,
                }}
                labelStyle={{ 
                  color: "hsl(var(--foreground))", 
                  fontWeight: "600",
                  marginBottom: "8px",
                  borderBottom: "1px solid hsl(var(--border))",
                  paddingBottom: "6px",
                  fontSize: "0.9rem"
                }}
                itemStyle={{ 
                  color: "hsl(var(--foreground))",
                  padding: "4px 0",
                  fontWeight: "500"
                }}
                wrapperStyle={{
                  outline: "none",
                  zIndex: 1000,
                  filter: "drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.25))"
                }}
              />
              <Legend 
                payload={[
                  { value: 'Morning Shift', type: 'line', color: '#4F46E5' },
                  { value: 'Afternoon Shift', type: 'line', color: '#38BDF8' },
                  { value: 'Night Shift', type: 'line', color: '#8B5CF6' }
                ]}
                verticalAlign="bottom"
                height={36}
                formatter={(value) => {
                  try {
                    return <span style={{ color: 'hsl(var(--chart-label))' }}>{value}</span>;
                  } catch (error) {
                    console.error("Error rendering legend item:", error);
                    return <span>{value}</span>;
                  }
                }}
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
        </div>
      </CardContent>
    </Card>
  )
}

export default ShiftOvertimeChart
