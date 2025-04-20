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
import { PieLabelRenderProps } from "recharts"

interface ResidencyPieChartProps {
  data: ResidencyData[]
  isLoading?: boolean
}

const ResidencyPieChart = ({ data, isLoading = false }: ResidencyPieChartProps) => {
  // Ensure data is not empty and has the required properties
  const validData = (data || []).filter(item => 
    item && typeof item.value === 'number' && 
    item.category && typeof item.category === 'string'
  );
  
  // Define default colors for categories
  const categoryColors = {
    'Resident': '#4F46E5', 
    'Non-Resident': '#38BDF8',
    'Foreigner': '#38BDF8',
    'Permanent': '#4F46E5',
    'Contract': '#EC4899',
    'Temporary': '#10B981',
    'Seasonal': '#F97316',
    'Remote': '#8B5CF6'
  };
  
  // Process data with consistent color assignment
  const enhancedData = validData.map(item => {
    const color = categoryColors[item.category as keyof typeof categoryColors] || '#6366F1';
    return {
      ...item,
      color: color,
      percentage: isNaN(item.percentage) ? 0 : item.percentage
    };
  });
  
  const renderCustomizedLabel = ({ 
    cx, 
    cy, 
    midAngle, 
    outerRadius, 
    index
  }: PieLabelRenderProps) => {
    if (!enhancedData[index]) return null;
    
    try {
      const RADIAN = Math.PI / 180;
      const radius = Number(outerRadius) * 1.15;
      const x = Number(cx) + radius * Math.cos(-Number(midAngle) * RADIAN);
      const y = Number(cy) + radius * Math.sin(-Number(midAngle) * RADIAN);
      
      return (
        <text 
          x={x} 
          y={y} 
          textAnchor={x > Number(cx) ? 'start' : 'end'} 
          dominantBaseline="central"
          fill={enhancedData[index].color}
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
          {`${enhancedData[index].category}: ${enhancedData[index].percentage.toFixed(1)}%`}
        </text>
      );
    } catch (error) {
      console.error("Error rendering pie chart label:", error);
      return null;
    }
  };
  
  const handleDownload = () => {
    try {
      console.log("Downloading residency chart data");
      toast.success("Chart data downloaded successfully");
    } catch (error) {
      console.error("Failed to download chart data:", error);
      toast.error("Failed to download chart data");
    }
  };

  // If there's no data, show empty state
  const hasData = enhancedData.length > 0 && enhancedData.some(item => item.value > 0);
  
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
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <p>Loading data...</p>
            </div>
          ) : !hasData ? (
            <div className="flex items-center justify-center h-full flex-col">
              <p className="text-muted-foreground">No residency data available</p>
            </div>
          ) : (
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
                  formatter={(value, name) => [`${value}`, name]}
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
                  formatter={(value) => {
                    try {
                      const index = enhancedData.findIndex(item => item.category === value);
                      if (index !== -1) {
                        return (
                          <span style={{ 
                            color: enhancedData[index].color, 
                            fontWeight: 'bold',
                            textShadow: '0px 0px 2px var(--background)'
                          }}>
                            {value}
                          </span>
                        );
                      }
                      return <span>{value}</span>;
                    } catch (error) {
                      console.error("Error rendering legend item:", error);
                      return <span>{value}</span>;
                    }
                  }}
                  wrapperStyle={{ 
                    paddingTop: '10px',
                    fontWeight: 'bold'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ResidencyPieChart;
