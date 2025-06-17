import React, { useState, useMemo, forwardRef, useImperativeHandle } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { ArrowDownToLine, BarChart3, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import logger from '@/lib/logger';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell, CartesianGrid } from "recharts";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import AnalyticsTabs from "./AnalyticsTabs";
import ExportButton from "@/components/ui/ExportButton";

// Extended type for overtime requests with reason data
interface OvertimeRequestWithReason extends OvertimeRequest {
  justification_text?: string;
}

interface MonthlyOvertimeBarChartProps {
  requests: (OvertimeRequest | OvertimeRequestWithReason)[];
  title?: string;
  description?: string;
  isLoading?: boolean;
  standalone?: boolean; // When true, renders without Card container
  showTabs?: boolean; // When false, hides the tabs
  activeTab?: string; // Force a specific tab to be active
}

interface MonthlyOvertimeBarChartHandle {
  download: () => void;
}

// Gradient colors for chart bars
const GRADIENT_COLORS = [
  "#4338ca", // indigo-700
  "#3b82f6", // blue-500
  "#0ea5e9", // sky-500
  "#06b6d4", // cyan-500 
  "#0891b2", // cyan-600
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
            {entry.name}: {entry.value} {entry.dataKey === 'hours' ? 'hours' : 'requests'}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const MonthlyOvertimeBarChart = forwardRef<MonthlyOvertimeBarChartHandle, MonthlyOvertimeBarChartProps>(
  function MonthlyOvertimeBarChart(
    {
  requests,
      title = "Monthly Overtime",
      description = "Overtime hours by month",
      isLoading = false,
      standalone = false,
      showTabs = true,
      activeTab: forcedActiveTab
    },
    ref
  ) {
  const [activeTabState, setActiveTabState] = useState<string>("hours");
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);
  
  // Use the forced activeTab if provided, otherwise use the state
  const activeTab = forcedActiveTab || activeTabState;
  
  const tabs = [
    { id: "hours", label: "Hours" },
    { id: "reason", label: "Reason" }
  ];

  // Process data for the chart
  const { chartDataHours, chartDataReason, hasDataHours, hasDataReason, totalHours } = useMemo(() => {
    // Check if we have valid requests data
    if (!requests || requests.length === 0) {
      logger.info('[MonthlyOvertimeBarChart] No data found');
      return {
        chartDataHours: [],
        chartDataReason: [],
        hasDataHours: false,
        hasDataReason: false,
        totalHours: 0
      };
    }
    
    // Get the last 12 months
    const today = new Date();
    const months: string[] = [];
    const fullMonths: string[] = [];
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(today.getMonth() - i);
      const monthShort = date.toLocaleString('default', { month: 'short' });
      const monthFull = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      months.push(monthShort);
      fullMonths.push(monthFull);
    }
    
    // Initialize data structure for hours
    const monthlyHours: Record<string, { month: string; hours: number; fullLabel: string }> = {};
    months.forEach((month, index) => {
      monthlyHours[month] = { 
        month, 
        hours: 0,
        fullLabel: fullMonths[index]
      };
    });
    
    // Initialize data structure for reasons
    const reasonCounts: Record<string, number> = {};
    
    // Aggregate overtime hours by month
    let total = 0;
    requests.forEach(request => {
      if (!request.date && !request.submittedAt && !request.submitted_at) return;
      
      const dateField = request.date || request.submittedAt || request.submitted_at;
      const date = new Date(dateField);
        if (isNaN(date.getTime())) return; // Skip invalid dates
      
      const monthKey = date.toLocaleString('default', { month: 'short' });
      
      // Only process if the month is in our 12-month window
      if (monthlyHours[monthKey]) {
        const hours = typeof request.hours === 'number' ? request.hours : 0;
        
        // Add hours to the appropriate month
        monthlyHours[monthKey].hours += hours;
        total += hours;
        
        // Track reason counts
        const reason = ('justification_text' in request && request.justification_text) || 
                       request.justification || 
                       'Unspecified';
        reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
      }
    });
    
    // Convert to array format for the hours chart
    const hoursData = Object.values(monthlyHours);
    
    // Convert to array format for the reason chart
    const reasonData = Object.entries(reasonCounts)
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // Top 5 reasons
    
    return {
      chartDataHours: hoursData,
      chartDataReason: reasonData,
      hasDataHours: hoursData.some(item => item.hours > 0),
      hasDataReason: reasonData.length > 0,
      totalHours: total
    };
  }, [requests]);

  const handleDownload = () => {
    try {
      // Create CSV content based on active tab
      if (activeTab === "hours") {
        const headers = ['Month', 'Hours'];
        const csvContent = [
          headers.join(','),
          ...chartDataHours.map(row => `${row.month},${row.hours}`)
        ].join('\n');
        
        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `monthly_overtime_hours_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const headers = ['Reason', 'Count'];
        const csvContent = [
          headers.join(','),
          ...chartDataReason.map(row => `"${row.reason}",${row.count}`)
        ].join('\n');
        
        // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
        link.setAttribute('download', `overtime_reasons_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      }
      
      toast.success('Data downloaded successfully');
    } catch (error) {
      logger.error('Failed to download chart data:', error);
      toast.error('Failed to download data');
    }
  };

  // Find the month with the highest hours
  const peakMonth = useMemo(() => {
    if (!hasDataHours) return null;
    return chartDataHours.reduce((max, item) => 
      item.hours > max.hours ? item : max, 
      { month: '', hours: 0, fullLabel: '' }
    );
  }, [chartDataHours, hasDataHours]);

  const renderHoursChart = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full"
    >
      {hasDataHours ? (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={chartDataHours}
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            onMouseMove={(state) => {
              if (state.isTooltipActive) {
                const activeItem = state.activePayload?.[0]?.payload;
                if (activeItem) {
                  setHoveredBar(activeItem.month);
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
              cursor={{ fill: 'hsl(var(--accent)/40)' }}
            />
            <Bar
              dataKey="hours"
              name="Overtime Hours"
              radius={[5, 5, 0, 0]}
            >
              {chartDataHours.map((entry, index) => (
                <Cell
                  key={`hours-${index}`}
                  fill={`url(#barGradient${index % GRADIENT_COLORS.length})`}
                  filter={hoveredBar === entry.month ? "drop-shadow(0px 0px 6px rgba(66, 153, 225, 0.5))" : undefined}
                  strokeWidth={hoveredBar === entry.month ? 1 : 0}
                  stroke="hsl(var(--primary))"
                />
              ))}
            </Bar>
            </BarChart>
          </ResponsiveContainer>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <p className="text-muted-foreground mb-2">No monthly overtime data available for hours</p>
          <p className="text-xs mt-2">Submit overtime requests to see monthly trends</p>
        </div>
      )}
    </motion.div>
  );

  const renderReasonChart = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full"
    >
      {hasDataReason ? (
        <ResponsiveContainer width="100%" height={320}>
            <BarChart 
              data={chartDataReason} 
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              layout="vertical" 
            onMouseMove={(state) => {
              if (state.isTooltipActive) {
                const activeItem = state.activePayload?.[0]?.payload;
                if (activeItem) {
                  setHoveredBar(activeItem.reason);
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
                  id={`barGradient${index + 5}`} // Different IDs from hours chart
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
              horizontal={true}
              vertical={false}
              stroke="hsl(var(--border)/50)" 
            />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={{ stroke: 'hsl(var(--muted-foreground)/40)' }}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 13 }}
            />
            <YAxis
              type="category"
              dataKey="reason"
              width={150}
              tickLine={false}
              axisLine={{ stroke: 'hsl(var(--muted-foreground)/40)' }}
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 13 }}
            />
            <Tooltip 
              content={<CustomTooltip />}
              cursor={{ fill: 'hsl(var(--accent)/40)' }}
            />
            <Bar
              dataKey="count"
              name="Request Count"
              radius={[0, 4, 4, 0]}
            >
              {chartDataReason.map((entry, index) => (
                <Cell
                  key={`reason-${index}`}
                  fill={`url(#barGradient${(index % GRADIENT_COLORS.length) + 5})`}
                  filter={hoveredBar === entry.reason ? "drop-shadow(0px 0px 6px rgba(66, 153, 225, 0.5))" : undefined}
                  strokeWidth={hoveredBar === entry.reason ? 1 : 0}
                  stroke="hsl(var(--primary))"
                />
              ))}
            </Bar>
            </BarChart>
          </ResponsiveContainer>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <p className="text-muted-foreground mb-2">No overtime reason data available</p>
          <p className="text-xs mt-2">Submit overtime requests with reasons to see this chart</p>
        </div>
      )}
    </motion.div>
  );

  useImperativeHandle(ref, () => ({
    download: handleDownload
  }));
  
  // Chart content that will be used in both standalone and card modes
  const chartContent = (
    <>
      {showTabs && (
        <div className="px-6">
      <AnalyticsTabs
            tabs={tabs} 
        activeTab={activeTab}
            onChange={setActiveTabState}
            variant="pill"
            layoutIdPrefix="monthly-overtime"
          />
        </div>
      )}
      
      <div className={cn("h-80 mt-6", isLoading ? "opacity-50" : "")}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-pulse h-64 w-full bg-muted rounded-lg" />
          </div>
        ) : (
          <>
      {activeTab === "hours" && renderHoursChart()}
      {activeTab === "reason" && renderReasonChart()}
          </>
        )}
    </div>
    </>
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
            <CardTitle className="text-xl font-bold flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-primary" />
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <ExportButton onClick={handleDownload} disabled={(activeTab === "hours" && !hasDataHours) || (activeTab === "reason" && !hasDataReason) || isLoading} />
        </div>
      </CardHeader>
      <CardContent className="pt-0 pb-4">
        {chartContent}
      </CardContent>
      {(activeTab === "hours" && peakMonth) || (activeTab === "reason" && hasDataReason) ? (
        <CardFooter className="flex-col items-start gap-2 text-sm">
          {activeTab === "hours" && peakMonth && (
            <div className="flex gap-2 font-medium leading-none">
              {peakMonth.month} has the highest overtime ({peakMonth.hours}h)
              <TrendingUp className="h-4 w-4" />
            </div>
          )}
          {activeTab === "reason" && hasDataReason && (
            <div className="flex gap-2 font-medium leading-none">
              "{chartDataReason[0]?.reason}" is the most common reason
              <TrendingUp className="h-4 w-4" />
            </div>
          )}
          <div className="leading-none text-muted-foreground">
            {activeTab === "hours" 
              ? `Total of ${totalHours} overtime hours recorded`
              : `Showing top ${chartDataReason.length} overtime reasons`
            }
          </div>
        </CardFooter>
      ) : null}
    </Card>
  );
});

export default MonthlyOvertimeBarChart;
