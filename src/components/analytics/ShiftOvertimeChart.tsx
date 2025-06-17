import React, { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import { ArrowDownToLine, BarChart3, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ShiftOvertimeTrend } from "@/types"
import { toast } from "sonner"
import logger from "@/lib/logger"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface ShiftOvertimeChartProps {
  data: ShiftOvertimeTrend[]
  isLoading?: boolean
  title?: string
  description?: string
}

// Gradient colors for chart bars
const GRADIENT_COLORS = [
  "#3b82f6", // blue-500
  "#06b6d4", // cyan-500 
  "#8b5cf6", // violet-500
  "#ec4899", // pink-500
  "#f97316", // orange-500
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    dataKey: string;
    name: string;
    color?: string;
    payload: Record<string, any>;
  }>;
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card/95 p-3 rounded-lg shadow-lg border border-border/40 backdrop-blur-sm">
        <p className="font-semibold text-card-foreground">{label}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} className="text-sm font-medium mt-1" style={{ color: entry.color }}>
            {entry.name}: {entry.value} hours
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ShiftOvertimeChart = ({ 
  data, 
  isLoading = false,
  title = "Monthly Overtime",
  description = "Overtime hours by shift type"
}: ShiftOvertimeChartProps) => {
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);
  
  // Ensure data is formatted correctly
  const formattedData = React.useMemo(() => (
    Array.isArray(data) ? data.map(item => ({
      ...item,
      month: item.month || 'Unknown',
      morningShift: typeof item.morningShift === 'number' ? item.morningShift : 0,
      afternoonShift: typeof item.afternoonShift === 'number' ? item.afternoonShift : 0,
      nightShift: typeof item.nightShift === 'number' ? item.nightShift : 0
    })) : []
  ), [data]);
  
  // Compute shift distribution data immutably from formattedData
  const shiftDistributionData = React.useMemo(() => {
    const totals: Record<string, { hours: number; requests: number }> = {
      Morning: { hours: 0, requests: 0 },
      Afternoon: { hours: 0, requests: 0 },
      Night: { hours: 0, requests: 0 },
    };
    
    for (const item of formattedData) {
      const morningShift = typeof item.morningShift === 'number' ? item.morningShift : 0;
      totals.Morning.hours += morningShift;
      totals.Morning.requests += morningShift > 0 ? 1 : 0;
      
      const afternoonShift = typeof item.afternoonShift === 'number' ? item.afternoonShift : 0;
      totals.Afternoon.hours += afternoonShift;
      totals.Afternoon.requests += afternoonShift > 0 ? 1 : 0;
      
      const nightShift = typeof item.nightShift === 'number' ? item.nightShift : 0;
      totals.Night.hours += nightShift;
      totals.Night.requests += nightShift > 0 ? 1 : 0;
    }
    
    return Object.entries(totals)
      .map(([shift, v], index) => ({ 
        shift, 
        ...v,
        color: GRADIENT_COLORS[index % GRADIENT_COLORS.length]
      }))
      .sort((a, b) => b.hours - a.hours);
  }, [formattedData]);

  const hasData = shiftDistributionData.some(item => item.hours > 0);
  const totalHours = shiftDistributionData.reduce((sum, item) => sum + item.hours, 0);
  
  // Handle CSV download
  const handleDownload = () => {
    try {
      // Create CSV content
      const headers = ['Shift', 'Hours', 'Requests'];
      const csvContent = [
        headers.join(','),
        ...shiftDistributionData.map(item => `${item.shift},${item.hours},${item.requests}`)
      ].join('\n');
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `overtime_shifts_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data downloaded successfully');
    } catch (error) {
      logger.error('Failed to download chart data:', error);
      toast.error('Failed to download data');
    }
  };

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-primary" />
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              disabled={!hasData || isLoading}
              className="flex items-center gap-1"
            >
              <ArrowDownToLine className="h-4 w-4 mr-1" />
              Export
            </Button>
          </motion.div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 pb-4">
        <div className={cn("h-80 mt-6", isLoading ? "opacity-50" : "")}>
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-pulse h-64 w-full bg-muted rounded-lg" />
            </div>
          ) : !hasData ? (
            <div className="flex items-center justify-center h-full flex-col">
              <p className="text-muted-foreground">No shift overtime data available</p>
              <p className="text-xs mt-2">Submit overtime requests with shift information</p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="h-full"
            >
              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={shiftDistributionData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                  barSize={40}
                  barGap={8}
                  onMouseMove={(state) => {
                    if (state.isTooltipActive) {
                      const activeItem = state.activePayload?.[0]?.payload;
                      if (activeItem) {
                        setHoveredBar(activeItem.shift);
                      }
                    } else {
                      setHoveredBar(null);
                    }
                  }}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  <defs>
                    {GRADIENT_COLORS.map((color, index) => (
                      <linearGradient
                        key={`gradient-${index}`}
                        id={`barGradient${index}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor={color} stopOpacity={0.9} />
                        <stop offset="100%" stopColor={color} stopOpacity={0.7} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    vertical={false}
                    stroke="hsl(var(--border)/50)" 
                  />
                  <XAxis
                    dataKey="shift"
                    tickLine={false}
                    axisLine={{ stroke: 'hsl(var(--muted-foreground)/40)' }}
                    tick={{ fill: 'hsl(var(--foreground))', fontSize: 13 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={{ stroke: 'hsl(var(--muted-foreground)/40)' }}
                    tickFormatter={(value) => `${value}h`}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 13 }}
                  />
                  <Tooltip 
                    content={<CustomTooltip />}
                    cursor={{ fill: 'hsl(var(--accent)/40)' }}
                  />
                  <Bar
                    dataKey="hours"
                    name="Hours"
                    radius={[5, 5, 0, 0]}
                  >
                    {shiftDistributionData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={`url(#barGradient${index % GRADIENT_COLORS.length})`}
                        filter={hoveredBar === entry.shift ? "drop-shadow(0px 0px 6px rgba(66, 153, 225, 0.5))" : undefined}
                        strokeWidth={hoveredBar === entry.shift ? 1 : 0}
                        stroke="hsl(var(--primary))"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {totalHours > 0 && (
            <>
              {shiftDistributionData[0]?.shift || "Morning"} shift has the highest overtime
              <TrendingUp className="h-4 w-4" />
            </>
          )}
        </div>
        <div className="leading-none text-muted-foreground">
          Showing overtime distribution across {shiftDistributionData.length} shifts
        </div>
      </CardFooter>
    </Card>
  );
};

export default ShiftOvertimeChart;
