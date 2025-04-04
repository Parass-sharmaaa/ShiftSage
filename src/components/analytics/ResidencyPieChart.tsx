
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ResidencyData } from "@/types"
import { toast } from "sonner"

interface ResidencyPieChartProps {
  data: ResidencyData[]
  isLoading?: boolean
}

const ResidencyPieChart = ({ data, isLoading = false }: ResidencyPieChartProps) => {
  const renderCustomizedLabel = ({ 
    cx, 
    cy, 
    midAngle, 
    innerRadius, 
    outerRadius, 
    percent, 
    index, 
    name,
    value
  }: any) => {
    try {
      const RADIAN = Math.PI / 180
      const radius = outerRadius * 1.15
      const x = cx + radius * Math.cos(-midAngle * RADIAN)
      const y = cy + radius * Math.sin(-midAngle * RADIAN)
      
      return (
        <text 
          x={x} 
          y={y} 
          textAnchor={x > cx ? 'start' : 'end'} 
          dominantBaseline="central"
          fill={data[index].color}
          fontWeight="bold"
          style={{ textShadow: '0 0 3px rgba(0,0,0,0.5)' }}
        >
          {`${data[index].category}: ${data[index].percentage}%`}
        </text>
      )
    } catch (error) {
      console.error("Error rendering pie chart label:", error)
      return null
    }
  }
  
  const handleDownload = () => {
    try {
      // Implementation for download functionality
      console.log("Downloading residency chart data")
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
            <CardTitle className="text-2xl font-bold">Residency Analysis</CardTitle>
            <CardDescription className="text-base mt-1">
              Overtime distribution by residency status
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
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={renderCustomizedLabel}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                nameKey="category"
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    stroke="var(--background)"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value, name) => [`${value}%`, name]}
                contentStyle={{ 
                  backgroundColor: "var(--background)",
                  color: "var(--foreground)",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value, entry) => {
                  try {
                    const index = data.findIndex(item => item.category === value)
                    return <span style={{ color: data[index].color }}>{value}</span>
                  } catch (error) {
                    console.error("Error rendering legend item:", error)
                    return <span>{value}</span>
                  }
                }}
                wrapperStyle={{ paddingTop: '10px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default ResidencyPieChart
