import React, { useState, useMemo, forwardRef, useImperativeHandle } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import { TrendingUp, ArrowDownToLine } from "lucide-react";
import { toast } from "sonner";
import logger from '@/lib/logger';
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import ExportButton from "@/components/ui/ExportButton";

interface DepartmentTrendlineChartProps {
  requests: OvertimeRequest[];
  title?: string;
  description?: string;
  isLoading?: boolean;
  standalone?: boolean; // When true, renders without Card container
}

interface DepartmentTrendlineChartHandle {
  download: () => void;
}

// Gradient colors for chart lines
const GRADIENT_COLORS = [
  "#4338ca", // indigo-700
  "#3b82f6", // blue-500
  "#0ea5e9", // sky-500
  "#06b6d4", // cyan-500 
  "#0891b2", // cyan-600
  "#0e7490", // cyan-700
  "#155e75", // cyan-800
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
          <p key={`item-${index}`} className="text-sm font-medium text-primary mt-1">
            {entry.name}: {entry.value} hours
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const DepartmentTrendlineChart = forwardRef<DepartmentTrendlineChartHandle, DepartmentTrendlineChartProps>(
  function DepartmentTrendlineChart(
    {
      requests,
      title = "Trend per Department",
      description = "Overtime hours trend by department",
      isLoading = false,
      standalone = false
    },
    ref
  ) {
  const [hoveredLine, setHoveredLine] = useState<string | null>(null);
  
  // Process data for the chart
  const { chartData, departments, departmentColors, hasData } = useMemo(() => {
    // Check if we have valid requests data
    if (!requests || requests.length === 0) {
      // Return empty data instead of generating sample data
      logger.info('[DepartmentTrendlineChart] No data found');
      return {
        chartData: [],
        departments: [],
        departmentColors: {},
        hasData: false
      };
    }
    
    // Only include approved requests
    const approvedRequests = requests.filter(req => req.status === 'approved');
    
    // Return empty data if no approved requests
    if (approvedRequests.length === 0) {
      return {
        chartData: [],
        departments: [],
        departmentColors: {},
        hasData: false
      };
    }
    
    // Get all unique departments and ensure proper naming
    const uniqueDepartments = Array.from(new Set(approvedRequests.map(req => {
      // Use a more descriptive name for missing departments
      return req.department ? req.department : 'Unassigned';
    })));
    
    // Create department colors mapping
    const deptColors = uniqueDepartments.reduce((acc, dept, index) => {
      acc[dept] = GRADIENT_COLORS[index % GRADIENT_COLORS.length];
      return acc;
    }, {} as Record<string, string>);
    
    // Get the last 6 months
    const today = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(today.getMonth() - 5); // Start from 6 months ago (including current month)
    
    // Create month labels
    const months: string[] = [];
    for (let i = 0; i < 6; i++) {
      const date = new Date(sixMonthsAgo);
      date.setMonth(sixMonthsAgo.getMonth() + i);
      months.push(date.toLocaleString('default', { month: 'short' }));
    }
    
    // Initialize data structure
    const monthlyData: Record<string, Record<string, number>> = {};
    months.forEach(month => {
      monthlyData[month] = {};
      uniqueDepartments.forEach(dept => {
        monthlyData[month][dept] = 0;
      });
    });
    
    // Aggregate overtime hours by month and department
    approvedRequests.forEach(req => {
      const date = new Date(req.date || req.submittedAt || req.submitted_at || new Date());
      const month = date.toLocaleString('default', { month: 'short' });
      
      // Only process if the month is in our 6-month window
      if (monthlyData[month]) {
        const department = req.department || 'Unassigned';
        const hours = typeof req.hours === 'number' ? req.hours : 0;
        
        // Add hours to the appropriate department and month
        monthlyData[month][department] = (monthlyData[month][department] || 0) + hours;
      }
    });
    
    // Convert to array format for the chart
    const formattedData = Object.entries(monthlyData).map(([month, deptData]) => {
      return {
        month,
        ...deptData
      };
    });
    
    // Check if we have any data to display
    const hasActualData = formattedData.length > 0 && uniqueDepartments.length > 0 && formattedData.some(item => {
      return uniqueDepartments.some(dept => item[dept] > 0);
    });
    
    return {
      chartData: formattedData,
      departments: uniqueDepartments,
      departmentColors: deptColors,
      hasData: hasActualData
    };
  }, [requests]);
  
  const handleDownload = () => {
    try {
      // Create CSV content
      const headers = ['Month', ...departments];
      const csvContent = [
        headers.join(','),
        ...chartData.map(item => {
          const deptValues = departments.map(dept => item[dept] || 0);
          return [item.month, ...deptValues].join(',');
        })
      ].join('\n');
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `department_trends_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data downloaded successfully');
    } catch (error) {
      logger.error('Failed to download chart data:', error);
      toast.error('Failed to download data');
    }
  };

  // Find the department with the highest growth
  const topDepartment = useMemo(() => {
    if (!hasData || departments.length === 0) return null;
    
    const growthByDept = departments.map(dept => {
      const firstMonth = chartData[0]?.[dept] || 0;
      const lastMonth = chartData[chartData.length - 1]?.[dept] || 0;
      return {
        department: dept,
        growth: lastMonth - firstMonth
      };
    });
    
    return growthByDept.sort((a, b) => b.growth - a.growth)[0];
  }, [chartData, departments, hasData]);

  useImperativeHandle(ref, () => ({
    download: handleDownload
  }));

  const renderChart = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full"
    >
      {!hasData ? (
        <div className="flex items-center justify-center h-full flex-col">
          <p className="text-muted-foreground">No overtime trend data available</p>
          <p className="text-xs mt-2">Submit and approve overtime requests to see department trends</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            onMouseMove={(state) => {
              if (state.isTooltipActive) {
                const activeItem = state.activePayload?.[0]?.dataKey;
                if (activeItem && departments.includes(activeItem)) {
                  setHoveredLine(activeItem);
                }
              } else {
                setHoveredLine(null);
              }
            }}
            onMouseLeave={() => setHoveredLine(null)}
          >
            <defs>
              {GRADIENT_COLORS.map((color, index) => (
                <linearGradient
                  key={`gradient-${index}`}
                  id={`lineGradient${index}`}
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0"
                >
                  <stop offset="0%" stopColor={color} stopOpacity={0.7} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.9} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              vertical={false}
              stroke="hsl(var(--border)/50)" 
            />
            <XAxis
              dataKey="month"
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
              cursor={{ stroke: 'hsl(var(--accent)/40)', strokeWidth: 1 }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              formatter={(value) => (
                <span className={cn(
                  "text-xs px-2 py-1 rounded transition-colors",
                  hoveredLine === value ? "bg-accent text-accent-foreground" : ""
                )}>
                  {value}
                </span>
              )}
            />
            {departments.map((dept, index) => (
              <Line
                key={dept}
                type="monotone"
                dataKey={dept}
                name={dept}
                stroke={`url(#lineGradient${index % GRADIENT_COLORS.length})`}
                strokeWidth={hoveredLine === dept ? 3 : 2}
                dot={{ 
                  r: hoveredLine === dept ? 6 : 4,
                  fill: departmentColors[dept],
                  strokeWidth: 0
                }}
                activeDot={{ 
                  r: 8, 
                  fill: departmentColors[dept],
                  stroke: "var(--background)",
                  strokeWidth: 2
                }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </motion.div>
  );

  // Chart content that will be used in both standalone and card modes
  const chartContent = (
    <div className={cn("h-80", isLoading ? "opacity-50" : "")}>
      {isLoading ? (
        <div className="flex items-center justify-center h-full">
          <div className="animate-pulse h-64 w-full bg-muted rounded-lg" />
        </div>
      ) : renderChart()}
    </div>
  );

  // Render with or without Card container based on standalone prop
  if (standalone) {
    return chartContent;
  }

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <ExportButton onClick={handleDownload} disabled={!hasData || isLoading} />
        </div>
      </CardHeader>
      <CardContent className="pt-0 pb-4">
        {chartContent}
      </CardContent>
      {topDepartment && topDepartment.growth > 0 && (
        <CardFooter className="flex-col items-start gap-2 text-sm">
          <div className="flex gap-2 font-medium leading-none">
            {topDepartment.department} shows highest growth trend
            <TrendingUp className="h-4 w-4" />
          </div>
          <div className="leading-none text-muted-foreground">
            Showing overtime trends across {departments.length} departments
          </div>
        </CardFooter>
      )}
    </Card>
  );
});

export default DepartmentTrendlineChart;
