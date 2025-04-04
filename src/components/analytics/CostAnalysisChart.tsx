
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

interface CostAnalysisChartProps {
  data: CostAnalysisData[]
  isLoading?: boolean
}

const CostAnalysisChart = ({ data, isLoading = false }: CostAnalysisChartProps) => {
  const [activeTab, setActiveTab] = useState("monthly_trends")
  
  const tabs = [
    { id: "monthly_trends", label: "Monthly Trends" }
  ]
  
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
            <BarChart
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
                orientation="left"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tickFormatter={(value) => `$${value / 1000}k`}
                domain={[0, 'dataMax + 5000']}
                tickCount={5}
              />
              <Tooltip 
                formatter={(value) => [`$${value.toLocaleString()}`, "Amount"]}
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
                  { value: 'Budget', type: 'square', color: '#38BDF8' }
                ]}
                verticalAlign="bottom" 
                height={36} 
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
