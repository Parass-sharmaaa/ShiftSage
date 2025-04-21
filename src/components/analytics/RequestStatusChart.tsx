import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartLegend, ChartLegendContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, TooltipProps } from "recharts"

interface RequestStatusChartProps {
  statusData: Array<{ name: string; value: number }>
  isLoading: boolean
}

// Custom tooltip component for consistent styling
const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border/50 bg-card/95 p-3 shadow-lg backdrop-blur-sm z-50">
        <p className="font-medium text-base mb-1">{payload[0].name}</p>
        <p className="text-base">
          <span className="font-semibold">Requests: </span>
          {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

const RequestStatusChart = ({ statusData, isLoading }: RequestStatusChartProps) => {
  const statusColors = {
    'Approved': 'hsl(var(--chart-green))',
    'Pending': 'hsl(var(--chart-orange))',
    'Rejected': 'hsl(var(--destructive))'
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Request Status Distribution</CardTitle>
        <CardDescription>Breakdown of request status</CardDescription>
      </CardHeader>
      <CardContent className="pb-10">
        <div className="h-[350px] w-full">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Skeleton className="h-full w-full rounded-md" />
            </div>
          ) : (
            <ChartContainer
              config={{
                approved: {
  color: statusColors.Approved,
  theme: { light: statusColors.Approved, dark: statusColors.Approved }
},
pending: {
  color: statusColors.Pending,
  theme: { light: statusColors.Pending, dark: statusColors.Pending }
},
rejected: {
  color: statusColors.Rejected,
  theme: { light: statusColors.Rejected, dark: statusColors.Rejected }
}
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="45%"
                    labelLine={false}
                    outerRadius={100}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => {
                      const percentValue = typeof percent === 'number' ? (percent * 100).toFixed(0) : '0';
                      return (
                        <text 
                          x={0} 
                          y={0} 
                          textAnchor="middle" 
                          fill="hsl(var(--chart-label))"
                          style={{ fontWeight: 'bold', textShadow: '0 0 4px rgba(0,0,0,0.5)' }}
                        >
                          {`${name}: ${percentValue}%`}
                        </text>
                      );
                    }}
                  >
                    {statusData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={statusColors[entry.name as keyof typeof statusColors] || 'hsl(var(--chart-blue))'}
                        stroke="var(--background)"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<CustomTooltip />}
                  />
                  <ChartLegend
                    content={
                      <ChartLegendContent className="mt-6" />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default RequestStatusChart
