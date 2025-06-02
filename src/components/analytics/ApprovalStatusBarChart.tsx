import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import logger from '@/lib/logger';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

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
  // Process data for the chart and determine if we have data to display in a single memo
  const { chartData, hasData } = useMemo(() => {
    // Check if we have valid requests data
    if (!requests || requests.length === 0) {
      // Return empty data instead of generating sample data
      logger.info('[ApprovalStatusBarChart] No data found');
      return { chartData: [], hasData: false };
    }
    
    // Get dates for both past and future (60 day window: 30 days past + 30 days future)
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 29); // 29 days ago
    
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30); // 30 days in the future
    
    // Create a map of dates
    const dateMap: Record<string, { date: string; approved: number; rejected: number }> = {};
    
    // Initialize dates from 30 days ago to 30 days in the future
    const startDate = new Date(thirtyDaysAgo);
    while (startDate <= thirtyDaysFromNow) {
      const dateStr = startDate.toISOString().split('T')[0];
      dateMap[dateStr] = { date: dateStr, approved: 0, rejected: 0 };
      startDate.setDate(startDate.getDate() + 1);
    }
    
    // Count approved and rejected requests
    requests.forEach(request => {
      // Use date, submittedAt, or submitted_at field
      const requestDate = request.date || request.submittedAt || request.submitted_at;
      if (!requestDate) return;
      
      try {
        const dateStr = new Date(requestDate).toISOString().split('T')[0];
        
        // Initialize the date in our map if it doesn't exist yet
        // This ensures we include dates outside our window if there are requests for them
        if (!dateMap[dateStr]) {
          dateMap[dateStr] = { date: dateStr, approved: 0, rejected: 0 };
        }
        
        // Only count requests with valid status
        if (request.status === 'approved') {
          dateMap[dateStr].approved += 1;
        } else if (request.status === 'rejected') {
          dateMap[dateStr].rejected += 1;
        }
      } catch (error) {
        // Skip invalid dates
        logger.error('[ApprovalStatusBarChart] Invalid date:', { error, requestDate });
      }
    });
    
    // Convert to array and sort by date
    const formattedData = Object.values(dateMap)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      // Format dates to be more readable
      .map(item => ({
        ...item,
        date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }));
    
    // Check if we have any data to display
    const hasActualData = formattedData.some(item => item.approved > 0 || item.rejected > 0);
    
    return {
      chartData: formattedData,
      hasData: hasActualData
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
      link.setAttribute('download', 'approval_status_data.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data downloaded successfully');
      logger.info('Downloaded approval status chart data');
    } catch (error) {
      logger.error('Failed to download chart data:', error);
      toast.error('Failed to download data');
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {hasData && (
          <Button variant="outline" size="icon" onClick={handleDownload}>
            <Download className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="pt-2">
        {hasData ? (
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
                layout="vertical"
              >
                <XAxis type="number" />
                <YAxis type="category" dataKey="date" />
                <Legend layout="horizontal" verticalAlign="top" align="center" />
                <Tooltip />
                <Bar dataKey="approved" stackId="a" fill="hsl(var(--chart-1))" name="Approved" />
                <Bar dataKey="rejected" stackId="a" fill="hsl(var(--chart-2))" name="Rejected" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[350px] text-center">
            <p className="text-muted-foreground mb-2">No approval data available</p>
            <p className="text-sm text-muted-foreground">Submit overtime requests with approvals/rejections to see status metrics</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ApprovalStatusBarChart;
