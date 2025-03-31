
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

interface RequestStatusChartProps {
  statusData: Array<{ name: string; value: number }>
  isLoading: boolean
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A569BD', '#5DADE2', '#58D68D'];

const RequestStatusChart = ({ statusData, isLoading }: RequestStatusChartProps) => {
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
                approved: { color: "#22c55e" },
                pending: { color: "#eab308" },
                rejected: { color: "#ef4444" }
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
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => {
                      const percentValue = typeof percent === 'number' ? (percent * 100).toFixed(0) : '0';
                      return `${name}: ${percentValue}%`;
                    }}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        labelKey="name"
                        formatter={(value, name) => [`${value} requests`, name]}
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
