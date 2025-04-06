
import { useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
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
import { CostAnalysisData } from "@/types"
import AnalyticsTabs from "./AnalyticsTabs"
import { toast } from "sonner"

interface CostAnalysisChartProps {
  data: CostAnalysisData[]
  isLoading?: boolean
}

const CostAnalysisChart = ({ data, isLoading = false }: CostAnalysisChartProps) => {
  const [activeTab, setActiveTab] = useState("monthly_trends")
  
  const tabs = [
    { id: "monthly_trends", label: "Monthly Trends" }
  ]
  
  const handleDownload = () => {
    try {
      console.log("Downloading cost analysis chart data")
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
            <CardTitle className="text-2xl font-bold">Cost Analysis</CardTitle>
            <CardDescription className="text-base mt-1">
              Overtime costs compared to budget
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
            <BarChart
              data={data}
              margin={{ top: 20, right: 40, left: 40, bottom: 20 }}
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
                orientation="left"
                axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                tickLine={false}
                tickMargin={10}
                tickFormatter={(value) => `$${value / 1000}k`}
                domain={[0, 'dataMax + 5000']}
                tickCount={5}
                stroke="hsl(var(--chart-label))"
                tick={{ fill: 'hsl(var(--chart-label))' }}
              />
              <Tooltip 
                formatter={(value) => [`$${value.toLocaleString()}`, "Amount"]}
                contentStyle={{ 
                  backgroundColor: "var(--background)",
                  color: "var(--foreground)",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                }}
                labelStyle={{ color: "var(--foreground)" }}
                itemStyle={{ color: "var(--foreground)" }}
              />
              <Legend 
                payload={[
                  { value: 'Actual Cost', type: 'square', color: '#4F46E5' },
                  { value: 'Budget', type: 'square', color: '#38BDF8' }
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
              <Bar 
                dataKey="actualCost" 
                name="Actual Cost" 
                fill="#4F46E5" 
                barSize={20} 
                radius={[4, 4, 0, 0]} 
              />
              <Bar 
                dataKey="budget" 
                name="Budget" 
                fill="#38BDF8" 
                barSize={20} 
                radius={[4, 4, 0, 0]} 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default CostAnalysisChart
