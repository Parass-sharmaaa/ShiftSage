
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
import { DepartmentComparison } from "@/types"
import AnalyticsTabs from "./AnalyticsTabs"

interface DepartmentComparisonChartProps {
  data: DepartmentComparison[]
  isLoading?: boolean
}

const DepartmentComparisonChart = ({ data, isLoading = false }: DepartmentComparisonChartProps) => {
  const [activeTab, setActiveTab] = useState("hours")
  
  const tabs = [
    { id: "hours", label: "Hours" },
    { id: "cost", label: "Cost" },
    { id: "per_employee", label: "Per Employee" }
  ]
  
  // Determine which data key to display based on active tab
  const getDataKey = () => {
    switch(activeTab) {
      case "hours": return "hours"
      case "cost": return "cost"
      case "per_employee": return "perEmployee"
      default: return "hours"
    }
  }
  
  // Format y-axis ticks based on active tab
  // Modified to ensure it always returns a string
  const formatYAxisTick = (value: number): string => {
    if (activeTab === "cost") {
      return `$${value}`
    } else if (activeTab === "hours") {
      return `${value}h`
    }
    return value.toString()
  }
  
  // Format tooltip values based on active tab
  const formatTooltipValue = (value: number) => {
    if (activeTab === "cost") {
      return `$${value.toLocaleString()}`
    } else if (activeTab === "hours") {
      return `${value} hours`
    } else if (activeTab === "per_employee") {
      return `${value} hours/employee`
    }
    return value.toString()
  }
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">Department Comparison</CardTitle>
            <CardDescription className="text-base mt-1">
              Overtime hours and costs by department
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
              margin={{ top: 20, right: 30, left: 40, bottom: 20 }}
              layout="vertical"
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
              <XAxis 
                type="number"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                domain={[0, 'dataMax + 20']}
                tickFormatter={formatYAxisTick}
              />
              <YAxis 
                dataKey="department" 
                type="category"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                width={100}
              />
              <Tooltip 
                formatter={(value) => [formatTooltipValue(Number(value)), ""]}
                labelFormatter={(label) => `Department: ${label}`}
                contentStyle={{ 
                  backgroundColor: "white", 
                  borderRadius: "8px",
                  border: "1px solid #f0f0f0",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
                }}
              />
              <Bar 
                dataKey={getDataKey()} 
                name={activeTab === "hours" ? "Hours" : activeTab === "cost" ? "Cost" : "Per Employee"} 
                radius={[0, 4, 4, 0]}
                label={{ position: 'right', formatter: formatYAxisTick }}
              >
                {data.map((entry, index) => (
                  <rect key={`rect-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default DepartmentComparisonChart
