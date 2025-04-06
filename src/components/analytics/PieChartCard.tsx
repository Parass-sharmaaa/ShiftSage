
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, TooltipProps } from "recharts"
import { OvertimeByDepartment } from "@/types"

interface PieChartCardProps {
  data: OvertimeByDepartment[]
  isLoading: boolean
}

// Bright colors that work well in dark mode
const COLORS = [
  '#38bdf8', // bright blue
  '#f472b6', // bright pink
  '#4ade80', // bright green
  '#fb923c', // bright orange
  '#a78bfa', // bright purple
  '#34d399', // teal
  '#fcd34d', // yellow
];

// Custom tooltip component for consistent styling
const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border/50 bg-card/95 p-3 shadow-lg backdrop-blur-sm z-50">
        <p className="font-medium text-base mb-1">{payload[0].name}</p>
        <p className="text-base">
          <span className="font-semibold">Percentage: </span>
          {typeof payload[0].value === 'number' ? `${payload[0].value.toFixed(1)}%` : '0.0%'}
        </p>
      </div>
    );
  }
  return null;
};

const PieChartCard = ({ data, isLoading }: PieChartCardProps) => {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-semibold">Department Overtime Distribution</CardTitle>
        <CardDescription>Percentage of total overtime by department</CardDescription>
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
                percentage: { color: "#8b5cf6" }
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="45%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="percentage"
                    nameKey="department"
                    label={({ department, percentage }) => {
                      // Handle the percentage formatting safely
                      const percentValue = typeof percentage === 'number' ? `${percentage.toFixed(1)}%` : '0.0%';
                      return `${department}: ${percentValue}`;
                    }}
                  >
                    {data.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]} 
                        stroke="var(--background)"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    wrapperStyle={{ paddingTop: 20, paddingBottom: 50 }}
                    formatter={(value, entry, index) => {
                      const color = COLORS[index % COLORS.length];
                      return <span style={{ color }}>{value}</span>;
                    }}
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

export default PieChartCard
