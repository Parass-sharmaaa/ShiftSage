import { useState } from "react"
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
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
  title?: string
  description?: string
}

// Custom tooltip component for consistent styling
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    const dataKey = payload[0].dataKey;
    const unit = dataKey === "hours" ? "hours" : "hours/employee";
    
    return (
      <div className="rounded-lg border border-border/50 bg-card/95 p-3 shadow-lg backdrop-blur-sm z-50">
        <p className="font-medium text-base mb-1">Department: {label}</p>
        <p className="text-base">
          <span className="font-semibold">{dataKey === "hours" ? "Overtime: " : "Per Employee: "}</span>
          {payload[0].value} {unit}
        </p>
      </div>
    );
  }
  return null;
};

const DepartmentComparisonChart = ({ 
  data, 
  title = "Department Comparison", 
  description = "Overtime hours by department"
}: DepartmentComparisonChartProps) => {
  const [activeTab, setActiveTab] = useState("hours")
  
  const tabs = [
    { id: "hours", label: "Hours" },
    { id: "per_employee", label: "Per Employee" }
  ]
  
  // Determine which data key to display based on active tab
  const getDataKey = () => {
    switch(activeTab) {
      case "hours": return "hours"
      case "per_employee": return "perEmployee"
      default: return "hours"
    }
  }
  
  // Format y-axis ticks based on active tab
  const formatYAxisTick = (value: number): string => {
    if (activeTab === "hours") {
      return `${value}h`
    }
    return value.toString()
  }
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">{title}</CardTitle>
            <CardDescription className="text-base mt-1">
              {description}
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
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={data}
              margin={{ top: 20, right: 30, left: 40, bottom: 20 }}
              layout="vertical"
            >
              <XAxis 
                type="number"
                axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                tickLine={false}
                tickMargin={10}
                domain={[0, 'dataMax + 20']}
                tickFormatter={formatYAxisTick}
                stroke="hsl(var(--chart-label))"
                tick={{ fill: 'hsl(var(--chart-label))' }}
              />
              <YAxis 
                dataKey="department" 
                type="category"
                axisLine={{ stroke: 'hsl(var(--chart-label))' }}
                tickLine={false}
                tickMargin={10}
                width={100}
                stroke="hsl(var(--chart-label))"
                tick={{ fill: 'hsl(var(--chart-label))' }}
              />
              <Tooltip 
                content={<CustomTooltip />}
                cursor={{ fill: 'hsl(var(--chart-label)/0.1)' }}
              />
              <Bar 
                dataKey={getDataKey()} 
                name={activeTab === "hours" ? "Hours" : "Per Employee"} 
                radius={[0, 4, 4, 0]}
                fill="hsl(217.2 91.2% 59.8%)" // Consistent blue color
                label={{ 
                  position: 'right', 
                  formatter: formatYAxisTick,
                  fill: 'hsl(var(--chart-label))',
                  fontSize: 12
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default DepartmentComparisonChart
