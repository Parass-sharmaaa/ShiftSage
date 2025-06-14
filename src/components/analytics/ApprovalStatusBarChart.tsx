import React, { useState, useMemo, forwardRef, useImperativeHandle } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { TrendingUp, ArrowDownToLine } from "lucide-react";
import { toast } from "sonner";
import logger from '@/lib/logger';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell, CartesianGrid } from "recharts";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import ExportButton from "@/components/ui/ExportButton";

interface ApprovalStatusBarChartProps {
  requests: OvertimeRequest[];
  title?: string;
  description?: string;
  isLoading?: boolean;
  standalone?: boolean; // When true, renders without Card container
}

interface ApprovalStatusBarChartHandle {
  download: () => void;
}

// Gradient colors for chart bars
const GRADIENT_COLORS = {
  approved: ["#22c55e", "#16a34a"], // green-500 to green-600
  rejected: ["#ef4444", "#dc2626"], // red-500 to red-600
};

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
          <p key={`item-${index}`} className="text-sm font-medium mt-1" 
             style={{ color: entry.dataKey === 'approved' ? GRADIENT_COLORS.approved[0] : GRADIENT_COLORS.rejected[0] }}>
            {entry.name}: {entry.value} requests
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ApprovalStatusBarChart = forwardRef<ApprovalStatusBarChartHandle, ApprovalStatusBarChartProps>(
  function ApprovalStatusBarChart(
    {
  requests,
      title = "Approved vs Rejected",
      description = "Approval status by date",
      isLoading = false,
      standalone = false
    },
    ref
  ) {
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);
  
  // Process data for the chart and determine if we have data to display in a single memo
  const { chartData, hasData, approvalRate } = useMemo(() => {
    // Check if we have valid requests data
    if (!requests || requests.length === 0) {
      // Return empty data instead of generating sample data
      logger.info('[ApprovalStatusBarChart] No data found');
      return { chartData: [], hasData: false, approvalRate: 0 };
    }
    
    // Get dates for both past and future (30 day window: 15 days past + 15 days future)
    const today = new Date();
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(today.getDate() - 14); // 15 days ago (including today)
    
    const fifteenDaysFromNow = new Date();
    fifteenDaysFromNow.setDate(today.getDate() + 15); // 15 days in the future
    
    // Create a map of dates
    const dateMap: Record<string, { date: string; approved: number; rejected: number; fullLabel: string }> = {};
    
    // Initialize dates from 15 days ago to 15 days in the future
    const startDate = new Date(fifteenDaysAgo);
    while (startDate <= fifteenDaysFromNow) {
      const dateStr = startDate.toISOString().split('T')[0];
      const fullLabel = startDate.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
      dateMap[dateStr] = { 
        date: startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        fullLabel,
        approved: 0, 
        rejected: 0 
      };
      startDate.setDate(startDate.getDate() + 1);
    }
    
    // Count approved and rejected requests
    let totalApproved = 0;
    let totalRejected = 0;
    
    requests.forEach(request => {
      // Use date, submittedAt, or submitted_at field
      const requestDate = request.date || request.submittedAt || request.submitted_at;
      if (!requestDate) return;
      
      try {
        const dateStr = new Date(requestDate).toISOString().split('T')[0];
        
        // Skip dates outside our window
        if (!dateMap[dateStr]) return;
        
        // Only count requests with valid status
        if (request.status === 'approved') {
          dateMap[dateStr].approved += 1;
          totalApproved += 1;
        } else if (request.status === 'rejected') {
          dateMap[dateStr].rejected += 1;
          totalRejected += 1;
        }
      } catch (error) {
        // Skip invalid dates
        logger.error('[ApprovalStatusBarChart] Invalid date:', { error, requestDate });
      }
    });
    
    // Convert to array and sort by date
    const formattedData = Object.values(dateMap)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Check if we have any data to display
    const hasActualData = formattedData.some(item => item.approved > 0 || item.rejected > 0);
    
    // Calculate approval rate
    const totalRequests = totalApproved + totalRejected;
    const approvalRate = totalRequests > 0 ? Math.round((totalApproved / totalRequests) * 100) : 0;
    
    return {
      chartData: formattedData,
      hasData: hasActualData,
      approvalRate
    };
  }, [requests]);
  
  const handleDownload = () => {
    try {
      // Create CSV content
      const headers = ['Date', 'Approved', 'Rejected'];
      const csvContent = [
        headers.join(','),
        ...chartData.map(row => `${row.date},${row.approved},${row.rejected}`)
      ].join('\n');
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `approval_status_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data downloaded successfully');
    } catch (error) {
      logger.error('Failed to download chart data:', error);
      toast.error('Failed to download data');
    }
  };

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
          <p className="text-muted-foreground">No approval data available</p>
          <p className="text-xs mt-2">Submit overtime requests with approvals/rejections to see status metrics</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                layout="vertical"
            stackOffset="expand"
            onMouseMove={(state) => {
              if (state.isTooltipActive) {
                const activeItem = state.activePayload?.[0]?.payload;
                if (activeItem) {
                  setHoveredBar(activeItem.date);
                }
              } else {
                setHoveredBar(null);
              }
            }}
            onMouseLeave={() => setHoveredBar(null)}
          >
            <defs>
              <linearGradient id="approvedGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={GRADIENT_COLORS.approved[0]} stopOpacity={0.7} />
                <stop offset="100%" stopColor={GRADIENT_COLORS.approved[1]} stopOpacity={0.9} />
              </linearGradient>
              <linearGradient id="rejectedGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={GRADIENT_COLORS.rejected[0]} stopOpacity={0.7} />
                <stop offset="100%" stopColor={GRADIENT_COLORS.rejected[1]} stopOpacity={0.9} />
              </linearGradient>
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
              dataKey="date"
              width={60}
              tickLine={false}
              axisLine={{ stroke: 'hsl(var(--muted-foreground)/40)' }}
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 13 }}
            />
            <Tooltip 
              content={<CustomTooltip />}
              cursor={{ fill: 'hsl(var(--accent)/40)' }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
            />
            <Bar 
              dataKey="approved" 
              stackId="a" 
              name="Approved"
              radius={[0, 4, 4, 0]}
              fill="url(#approvedGradient)"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`approved-${index}`}
                  fillOpacity={hoveredBar === entry.date ? 0.9 : 0.7}
                  strokeWidth={hoveredBar === entry.date ? 1 : 0}
                  stroke={GRADIENT_COLORS.approved[0]}
                />
              ))}
            </Bar>
            <Bar 
              dataKey="rejected" 
              stackId="a" 
              name="Rejected"
              radius={[0, 4, 4, 0]}
              fill="url(#rejectedGradient)"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`rejected-${index}`}
                  fillOpacity={hoveredBar === entry.date ? 0.9 : 0.7}
                  strokeWidth={hoveredBar === entry.date ? 1 : 0}
                  stroke={GRADIENT_COLORS.rejected[0]}
                />
              ))}
            </Bar>
              </BarChart>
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
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {approvalRate}% approval rate
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Showing approval status for the last 30 days
        </div>
      </CardFooter>
    </Card>
  );
});

export default ApprovalStatusBarChart;
