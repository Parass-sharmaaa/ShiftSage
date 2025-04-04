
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
import { OvertimeTrend } from "@/types"
import AnalyticsTabs from "./AnalyticsTabs"

interface OvertimeTrendsChartProps {
  data: OvertimeTrend[]
  isLoading?: boolean
}

const OvertimeTrendsChart = ({ data, isLoading = false }: OvertimeTrendsChartProps) => {
  const [activeTab, setActiveTab] = useState("monthly_trends")
  
  const tabs = [
    { id: "monthly_trends", label: "Monthly Trends" }
  ]
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">Overtime Trends</CardTitle>
            <CardDescription className="text-base mt-1">
              Overtime hours over time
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
                dataKey="date" 
                axisLine={false}
                tickLine={false}
                tickMargin={10}
              />
              <YAxis 
                orientation="left"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tickFormatter={(value) => `${value}h`}
                domain={[0, 'dataMax + 5']}
                tickCount={5}
              />
              <Tooltip 
                formatter={(value) => [`${value} hours`, "Hours"]}
                contentStyle={{ 
                  backgroundColor: "white", 
                  borderRadius: "8px",
                  border: "1px solid #f0f0f0",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
                }}
              />
              <Legend 
                payload={[
                  { value: 'Overtime Hours', type: 'square', color: '#4F46E5' }
                ]}
                verticalAlign="bottom" 
                height={36} 
              />
              <Bar 
                dataKey="hours" 
                name="Hours" 
                fill="#4F46E5" 
                barSize={30} 
                radius={[4, 4, 0, 0]} 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default OvertimeTrendsChart
