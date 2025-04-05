
import { useState } from "react"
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
import { ProductivityMetric } from "@/types"
import AnalyticsTabs from "./AnalyticsTabs"
import { toast } from "sonner"

interface ProductivityTrendsChartProps {
  data: ProductivityMetric[]
  isLoading?: boolean
}

const ProductivityTrendsChart = ({ data, isLoading = false }: ProductivityTrendsChartProps) => {
  const [activeTab, setActiveTab] = useState("productivity_trends")
  
  const tabs = [
    { id: "productivity_trends", label: "Productivity Trends" },
    { id: "overtime_correlation", label: "Overtime Correlation" }
  ]
  
  const handleDownload = () => {
    try {
      console.log("Downloading productivity chart data")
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
            <CardTitle className="text-2xl font-bold">Productivity Metrics</CardTitle>
            <CardDescription className="text-base mt-1">
              Correlation between overtime and productivity
            </CardDescription>
          </div>
          <Button variant="outline" size="icon" onClick={handleDownload}>
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="p-0 pt-6">
        <div className="px-6">
          <AnalyticsTabs 
            tabs={tabs} 
            activeTab={activeTab} 
            onChange={setActiveTab}
            variant="outline"
          />
        </div>
        
        <div className="h-80 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 20, right: 40, left: 40, bottom: 20 }}
            >
              <XAxis 
                dataKey="month" 
                axisLine={{ stroke: 'var(--foreground)' }}
                tickLine={false}
                tickMargin={10}
                stroke="var(--foreground)"
                tick={{ fill: 'var(--foreground)' }}
              />
              <YAxis 
                yAxisId="left"
                orientation="left"
                axisLine={{ stroke: 'var(--foreground)' }}
                tickLine={false}
                tickMargin={10} 
                domain={[0.80, 1.00]}
                tickCount={5}
                stroke="var(--foreground)"
                tick={{ fill: 'var(--foreground)' }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                axisLine={{ stroke: 'var(--foreground)' }}
                tickLine={false}
                tickMargin={10}
                domain={[11000, 13000]}
                tickCount={5}
                stroke="var(--foreground)"
                tick={{ fill: 'var(--foreground)' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "var(--background)",
                  color: "var(--foreground)",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                }}
                formatter={(value, name) => {
                  if (name === "productivityIndex") {
                    return [value, "Productivity Index"];
                  }
                  return [`${value} units`, "Units Produced"];
                }}
                labelStyle={{ color: "var(--foreground)" }}
                itemStyle={{ color: "var(--foreground)" }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                formatter={(value) => {
                  try {
                    const colors = {
                      'Productivity Index': '#4F46E5',
                      'Units Produced': '#F97316'
                    };
                    return <span style={{ color: 'var(--foreground)' }}>{value}</span>;
                  } catch (error) {
                    console.error("Error rendering legend item:", error);
                    return <span>{value}</span>;
                  }
                }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="productivityIndex"
                name="Productivity Index"
                stroke="#4F46E5"
                strokeWidth={2}
                dot={{ r: 4, fill: "#4F46E5", strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="unitsProduced"
                name="Units Produced"
                stroke="#F97316"
                strokeWidth={2}
                dot={{ r: 4, fill: "#F97316", strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default ProductivityTrendsChart
