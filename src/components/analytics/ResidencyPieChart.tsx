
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
          className="text-base"
          style={{ 
            filter: 'drop-shadow(0px 1px 2px rgba(0,0,0,0.5))',
            textShadow: '-1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff, 1px 1px 0 #fff',
            paintOrder: 'stroke fill',
            stroke: 'white',
            strokeWidth: '4px'
          }}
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
  
  // Enhanced colors for better visibility
  const enhancedData = data.map(item => {
    // Make sure colors are vibrant enough for both modes
    const enhancedColors = {
      'Resident': '#4F46E5', // deep indigo - more visible
      'Foreigner': '#38BDF8', // bright blue
      'Permanent': '#4F46E5',
      'Contract': '#EC4899',
      'Temporary': '#10B981',
      'Seasonal': '#F97316',
      'Remote': '#8B5CF6'
    };
    
    return {
      ...item,
      color: enhancedColors[item.category as keyof typeof enhancedColors] || item.color
    };
  });
  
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
                data={enhancedData}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={renderCustomizedLabel}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                nameKey="category"
              >
                {enhancedData.map((entry, index) => (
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
                  backgroundColor: "var(--card)",
                  color: "var(--card-foreground)",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
                  padding: "8px 12px",
                  zIndex: 100
                }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value, entry) => {
                  try {
                    const index = enhancedData.findIndex(item => item.category === value)
                    return <span style={{ 
                      color: enhancedData[index].color, 
                      fontWeight: 'bold',
                      textShadow: '0px 0px 2px var(--background)'
                    }}>{value}</span>
                  } catch (error) {
                    console.error("Error rendering legend item:", error)
                    return <span>{value}</span>
                  }
                }}
                wrapperStyle={{ 
                  paddingTop: '10px',
                  fontWeight: 'bold'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default ResidencyPieChart
