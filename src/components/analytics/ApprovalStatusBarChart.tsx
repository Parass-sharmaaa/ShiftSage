import React, { useMemo, forwardRef, useImperativeHandle } from 'react';
import { OvertimeRequest } from "@/types";
import { TrendingUp } from "lucide-react";
import logger from '@/lib/logger';
import { cn } from "@/lib/utils";
import MultiLineChart, { MultiLineChartHandle } from "@/components/ui/MultiLineChart";
import { ChartConfig } from "@/components/ui/chart";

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

const ApprovalStatusBarChart = forwardRef<ApprovalStatusBarChartHandle, ApprovalStatusBarChartProps>(
  function ApprovalStatusBarChart(
    {
      requests,
      title = "Approved vs Rejected",
      description = "Showing approval status for the last 30 days",
      isLoading = false,
      standalone = false
    },
    ref
  ) {
  const chartRef = React.useRef<MultiLineChartHandle>(null);
  
  // Process data for the line chart
  const { chartData, hasData, approvalRate } = useMemo(() => {
    // Check if we have valid requests data
    if (!requests || requests.length === 0) {
      logger.info('[ApprovalStatusBarChart] No data found');
      return { chartData: [], hasData: false, approvalRate: 0 };
    }
    
    // Get dates for past 30 days
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 29); // 30 days including today
    
    // Create a map of dates
    const dateMap: Record<string, { date: string; approved: number; rejected: number; fullDate: Date }> = {};
    
    // Initialize dates from 30 days ago to today
    const startDate = new Date(thirtyDaysAgo);
    while (startDate <= today) {
      const dateStr = startDate.toISOString().split('T')[0];
      const displayDate = startDate.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
      dateMap[dateStr] = { 
        date: displayDate,
        fullDate: new Date(startDate),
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
    const sortedData = Object.values(dateMap)
      .sort((a, b) => a.fullDate.getTime() - b.fullDate.getTime());
    
    // Debug logging for negative values before transformation
    // This can happen due to data inconsistencies or calculation errors in the source data
    // We handle this by converting negative values to zero to prevent rendering issues
    const hasNegativeValuesBefore = sortedData.some(item => item.approved < 0 || item.rejected < 0);
    if (hasNegativeValuesBefore) {
      const negativeItems = sortedData.filter(item => item.approved < 0 || item.rejected < 0);
      logger.error('[ApprovalStatusBarChart] Found negative values in source data:', {
        negativeItems,
        negativeApproved: negativeItems.map(i => i.approved).filter(v => v < 0),
        negativeRejected: negativeItems.map(i => i.rejected).filter(v => v < 0)
      });
    }
    
    const formattedData = sortedData.map(({ date, approved, rejected }) => ({
      date,
      approved: Math.max(0, approved), // Ensure never negative
      rejected: Math.max(0, rejected)  // Ensure never negative
    }));
    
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

  // Chart configuration for the line chart using new theme system
  const chartConfig: ChartConfig = {
    approved: {
      label: "Approved",
      color: "hsl(var(--chart-approved))", // Green from theme
    },
    rejected: {
      label: "Rejected", 
      color: "hsl(var(--chart-rejected))", // Red from theme
    },
  };

  // Forward the download functionality to the MultiLineChart
  useImperativeHandle(ref, () => ({
    download: () => {
      if (chartRef.current) {
        chartRef.current.download();
      }
    }
  }));

  // Footer content for the chart
  const footerContent = (
    <div className="flex w-full items-start gap-2 text-sm">
      <div className="grid gap-2">
        <div className="flex items-center gap-2 leading-none font-medium">
          {approvalRate}% approval rate
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground flex items-center gap-2 leading-none">
          {description}
        </div>
      </div>
    </div>
  );

  return (
    <MultiLineChart
      ref={chartRef}
      data={chartData}
      config={chartConfig}
      title={title}
      description={hasData ? undefined : "No approval data available"}
      isLoading={isLoading}
      standalone={standalone}
      height={320}
      xAxisKey="date"
      footerContent={footerContent}
      exportFilename="approval_status"
      className={cn(isLoading ? "opacity-50" : "")}
    />
  );
});

export default ApprovalStatusBarChart;
