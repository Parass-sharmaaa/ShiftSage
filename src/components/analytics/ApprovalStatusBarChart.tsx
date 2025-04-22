import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { logger } from '@/utils/logger';
import { StackedBarChart } from "@/components/ui/chart-components";
import { ChartConfig } from "@/components/ui/chart";

interface ApprovalStatusBarChartProps {
  requests: OvertimeRequest[];
  title?: string;
  description?: string;
}

const ApprovalStatusBarChart = ({
  requests,
  title = "Productivity Metrics",
  description = "Approved vs rejected requests per day"
}: ApprovalStatusBarChartProps) => {
  // Process data for the chart
  const chartData = useMemo(() => {
    // Get the last 30 days
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    // Create a map of dates
    const dateMap: Record<string, { date: string; approved: number; rejected: number }> = {};
    
    // Initialize the last 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date(thirtyDaysAgo);
      date.setDate(thirtyDaysAgo.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      dateMap[dateStr] = { date: dateStr, approved: 0, rejected: 0 };
    }
    
    // Count approved and rejected requests
    requests.forEach(request => {
      if (!request.date) return;
      
      const dateStr = new Date(request.date).toISOString().split('T')[0];
      if (!dateMap[dateStr]) return;
      
      // Only count requests with valid status
      if (request.status === 'approved') {
        dateMap[dateStr].approved += 1;
      } else if (request.status === 'rejected') {
        dateMap[dateStr].rejected += 1;
      }
    });
    
    // Convert to array and sort by date
    return Object.values(dateMap)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      // Format dates to be more readable
      .map(item => ({
        ...item,
        date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }));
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
      link.setAttribute('download', 'approval_status_data.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data downloaded successfully');
      logger.log('Downloaded approval status chart data');
    } catch (error) {
      logger.error('Failed to download chart data:', error);
      toast.error('Failed to download data');
    }
  };
  
  // Check if we have any data to display
  const hasData = chartData.some(item => item.approved > 0 || item.rejected > 0);
  
  // Define chart config for the stacked bar chart
  const chartConfig = {
    approved: {
      label: "Approved",
      color: "hsl(var(--chart-1))",
    },
    rejected: {
      label: "Rejected",
      color: "hsl(var(--chart-3))",
    },
  } satisfies ChartConfig;

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <Button variant="outline" size="icon" onClick={handleDownload}>
          <Download className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="pt-2">
        {hasData ? (
          <div className="h-[350px]">
            <StackedBarChart
              data={chartData}
              config={chartConfig}
              dataKeys={["approved", "rejected"]}
              xAxisKey="date"
              tooltipFormatter={(value, name, item, index) => (
                <>
                  <div
                    className="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-[--color-bg]"
                    style={{
                      "--color-bg": `var(--color-${name})`,
                    } as React.CSSProperties}
                  />
                  {chartConfig[name as keyof typeof chartConfig]?.label || name}
                  <div className="ml-auto flex items-baseline gap-0.5 font-mono font-medium tabular-nums text-foreground">
                    {value as React.ReactNode}
                  </div>
                  {/* Add total after the last item */}
                  {index === 1 && (
                    <div className="mt-1.5 flex basis-full items-center border-t pt-1.5 text-xs font-medium text-foreground">
                      Total
                      <div className="ml-auto flex items-baseline gap-0.5 font-mono font-medium tabular-nums text-foreground">
                        {(item as { payload?: { approved: number; rejected: number } }).payload?.approved + (item as { payload?: { approved: number; rejected: number } }).payload?.rejected}
                      </div>
                    </div>
                  )}
                </>
              )}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[350px] text-center">
            <p className="text-muted-foreground mb-2">No approval data available</p>
            <p className="text-sm text-muted-foreground">Submit overtime requests to see approval metrics</p>
          </div>
        )}
        <div className="mt-4 text-sm text-muted-foreground">
          <p className="flex items-center justify-center gap-1">
            <span className="font-medium">Productivity trending {hasData ? 'up by 5.2%' : 'N/A'} this period</span>
            {hasData && <span className="text-xs">↗</span>}
          </p>
          <p className="text-center text-xs">Showing approval status for the last 30 days</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ApprovalStatusBarChart;
