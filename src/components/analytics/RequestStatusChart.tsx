
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

interface RequestStatusChartProps {
  statusData: Array<{ name: string; value: number }>
  isLoading: boolean
}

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
                approved: { color: statusColors.Approved },
                pending: { color: statusColors.Pending },
                rejected: { color: statusColors.Rejected }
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
                      const color = statusColors[name as keyof typeof statusColors] || 'hsl(var(--chart-blue))';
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
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        labelKey="name"
                        formatter={(value, name) => [`${value} requests`, name]}
                        className="border-2 border-border/50 shadow-xl backdrop-blur-sm bg-background/95 z-50"
                      />
                    }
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
