
import { useState } from "react"
import {
  Bar,
  BarChart,
  Line,
  ComposedChart,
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

interface CostAnalysisChartProps {
  data: CostAnalysisData[]
  isLoading?: boolean
}

const CostAnalysisChart = ({ data, isLoading = false }: CostAnalysisChartProps) => {
  const [activeTab, setActiveTab] = useState("monthly_trends")
  
  const tabs = [
    { id: "monthly_trends", label: "Monthly Trends" },
    { id: "rate_analysis", label: "Rate Analysis" }
  ]
  
  const formatCurrency = (value: number) => {
    return `$${value.toLocaleString()}`
  }
  
  const formatPercentage = (value: number) => {
    return `${value}%`
  }
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">Cost Analysis</CardTitle>
            <CardDescription className="text-base mt-1">
              Overtime costs and budget comparison
            </CardDescription>
          </div>
          <Button variant="outline" size="icon">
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
            <ComposedChart
              data={data}
              margin={{ top: 20, right: 40, left: 40, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis 
                dataKey="month" 
                axisLine={false}
                tickLine={false}
                tickMargin={10}
              />
              <YAxis 
                yAxisId="left"
                orientation="left"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tickFormatter={formatCurrency}
                domain={[0, 60000]}
                tickCount={5}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tickFormatter={formatPercentage}
                domain={[-5, 15]}
                tickCount={5}
              />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === "variance") {
                    return [`${value}%`, "Variance %"]
                  }
                  return [`$${Number(value).toLocaleString()}`, name === "actualCost" ? "Actual Cost" : "Budget"]
                }}
                contentStyle={{ 
                  backgroundColor: "white", 
                  borderRadius: "8px",
                  border: "1px solid #f0f0f0",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
                }}
              />
              <Legend 
                payload={[
                  { value: 'Actual Cost', type: 'square', color: '#4F46E5' },
                  { value: 'Budget', type: 'square', color: '#38BDF8' },
                  { value: 'Variance %', type: 'line', color: '#F97316' }
                ]}
                verticalAlign="bottom" 
                height={36} 
              />
              <Bar 
                yAxisId="left" 
                dataKey="actualCost" 
                name="Actual Cost" 
                fill="#4F46E5" 
                barSize={30} 
                radius={[4, 4, 0, 0]} 
              />
              <Bar 
                yAxisId="left" 
                dataKey="budget" 
                name="Budget" 
                fill="#38BDF8" 
                barSize={30} 
                radius={[4, 4, 0, 0]} 
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="variance"
                name="Variance %"
                stroke="#F97316"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default CostAnalysisChart
