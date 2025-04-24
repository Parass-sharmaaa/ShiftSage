import React, { useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { logger } from '@/utils/logger';

interface ChartDataItem {
  month: string;
  hours: number;
  fullLabel: string;
}

interface MonthlyOvertimeBarChartProps {
  requests: OvertimeRequest[];
  title?: string;
  description?: string;
  standalone?: boolean; // When true, renders without Card container
}

const MonthlyOvertimeBarChart = ({
  requests,
  title = "Monthly Overtime",
  description = "Approved overtime requests per month",
  standalone = false
}: MonthlyOvertimeBarChartProps) => {
  // Process data for the chart - with stable reference to prevent re-renders
  const { chartData, trendPercentage } = useMemo(() => {
    // We only need to log once to avoid infinite console output
    if (requests.length > 0) {
      logger.log(`Processing ${requests.length} approved requests for monthly chart`);
    }
    
    // All requests passed in should already be approved with hours > 0
    // We're just making sure here
    const validRequests = requests.filter(req => {
      return req.hours && req.hours > 0;
    });
    
    // Get the current month and previous 11 months (total of 12 months)
    const today = new Date();
    
    // Create month labels for the current month and previous 11 months
    const months: string[] = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(today.getMonth() - i);
      months.push(date.toLocaleString('default', { month: 'short', year: 'numeric' }));
    }
    
    // Initialize data structure with zero values for all months
    const monthlyData: Record<string, number> = {};
    months.forEach(month => {
      monthlyData[month] = 0;
    });
    
    // Only log months once to avoid infinite console spam
    if (months.length > 0 && requests.length > 0) {
      logger.log('Months in our window:', months);
    }
    
    // Process and aggregate the data by month
    validRequests.forEach(req => {
      // Handle different date field formats
      const dateStr = req.date;
      if (!dateStr) return;
      
      try {
        // Parse the date string to a Date object
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return; // Skip invalid dates
        
        // Format the date to match our month format (e.g., "Apr 2025")
        const month = date.toLocaleString('default', { month: 'short', year: 'numeric' });
        
        // Only include data from the months in our window
        if (months.includes(month)) {
          monthlyData[month] = (monthlyData[month] || 0) + (req.hours || 0);
        }
      } catch (error) {
        logger.error('Error processing date:', error);
      }
    });
    
    // Only log aggregated data once if we have valid data
    if (Object.values(monthlyData).some(v => v > 0)) {
      logger.log('Monthly aggregated data:', monthlyData);
    }
    
    // No sample data - only use real data from the cache
    
    // Convert to chart data format
    const data: ChartDataItem[] = months.map(month => ({
      month: month.split(' ')[0], // Just show the month abbreviation in the chart
      hours: monthlyData[month] || 0,
      fullLabel: month // Keep the full label for tooltips
    }));
    
    // Calculate trend percentage
    let trendValue = 0;
    if (data.length >= 2) {
      const lastTwoMonths = data.slice(-2);
      const previousMonth = lastTwoMonths[0].hours;
      const currentMonth = lastTwoMonths[1].hours;
      
      if (previousMonth > 0) {
        trendValue = parseFloat((((currentMonth - previousMonth) / previousMonth) * 100).toFixed(1));
      }
    }
    
    return { chartData: data, trendPercentage: trendValue };
  }, [requests]);
  
  const handleDownload = () => {
    try {
      // Create CSV content
      const headers = ['Month', 'Hours'];
      const csvContent = [
        headers.join(','),
        ...chartData.map(row => `${row.fullLabel},${row.hours}`)
      ].join('\n');
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'monthly_overtime_data.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data downloaded successfully');
      logger.log('Downloaded monthly overtime chart data');
    } catch (error) {
      logger.error('Failed to download chart data:', error);
      toast.error('Failed to download data');
    }
  };
  
  // Listen for download button clicks from parent component
  useEffect(() => {
    const handleExternalDownload = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.hasAttribute('data-download-monthly-chart')) {
        handleDownload();
      }
    };
    
    document.body.addEventListener('click', handleExternalDownload);
    
    return () => {
      document.body.removeEventListener('click', handleExternalDownload);
    };
  }, []);
  
  // Check if we have any data to display
  const hasData = chartData.some(item => item.hours > 0);
  
  // Chart content that will be used in both standalone and card modes
  const chartContent = (
    <>
      {hasData ? (
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
            >
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value) => [`${value} hours`, 'Overtime']}
                labelFormatter={(label, payload) => {
                  if (payload && payload.length > 0) {
                    return payload[0].payload.fullLabel;
                  }
                  return label;
                }}
              />
              <Legend />
              <Bar dataKey="hours" name="Overtime Hours" fill="hsl(var(--chart-1))" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[350px] text-center">
          <p className="text-muted-foreground mb-2">No monthly overtime data available</p>
          <p className="text-sm text-muted-foreground">Submit overtime requests to see monthly trends</p>
        </div>
      )}

    </>
  );
  
  // If standalone mode is enabled, return just the chart content
  if (standalone) {
    return chartContent;
  }
  
  // Otherwise return the chart wrapped in a Card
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
        {chartContent}
      </CardContent>
    </Card>
  );
};

export default MonthlyOvertimeBarChart;
