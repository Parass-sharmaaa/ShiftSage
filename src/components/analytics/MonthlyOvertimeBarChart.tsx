import React, { useMemo, useEffect, useCallback, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import logger from '@/lib/logger';
import AnalyticsTabs from "./AnalyticsTabs";

interface ChartDataItemHours {
  month: string;
  hours: number;
  fullLabel: string;
}

interface ChartDataItemReason {
  reason: string;
  count: number;
}

// Extended type to handle the joined data that includes justification_text
interface OvertimeRequestWithJustification extends OvertimeRequest {
  justification_text?: string;
}

interface MonthlyOvertimeBarChartProps {
  requests: OvertimeRequest[];
  title?: string;
  description?: string;
  standalone?: boolean;
}

const MonthlyOvertimeBarChart = ({
  requests,
  title = "Monthly Overtime Analysis",
  description = "Approved overtime requests trends",
  standalone = false
}: MonthlyOvertimeBarChartProps) => {
  const [activeTab, setActiveTab] = useState("hours");

  // Process data for the "Hours" chart (existing logic)
  const { chartDataHours } = useMemo(() => {
    // We only need to log once to avoid infinite console output
    if (requests.length > 0) {
      logger.error(`Processing ${requests.length} approved requests for monthly chart`);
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
      logger.error('Months in our window:', {months});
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
        console.error('Error processing date:', error);
      }
    });
    
    // Only log aggregated data once if we have valid data
    if (Object.values(monthlyData).some(v => v > 0)) {
      logger.error('Monthly aggregated data:', monthlyData);
    }
    
    // No sample data - only use real data from the cache
    
    // Convert to chart data format
    const data: ChartDataItemHours[] = months.map(month => ({
      month: month.split(' ')[0], // Just show the month abbreviation in the chart
      hours: monthlyData[month] || 0,
      fullLabel: month // Keep the full label for tooltips
    }));
    
    return { chartDataHours: data };
  }, [requests]);

  // Process data for the "Reason" chart (new logic for current month)
  const { chartDataReason } = useMemo(() => {
    if (activeTab !== "reason") return { chartDataReason: [] };

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const requestsThisMonth = requests.filter(req => {
      if (!req.date) return false;
      try {
        const requestDate = new Date(req.date);
        return requestDate.getMonth() === currentMonth && requestDate.getFullYear() === currentYear;
      } catch {
        return false;
      }
    });

    const reasonCounts: Record<string, number> = {};
    requestsThisMonth.forEach(req => {
      const reasonText = (req as OvertimeRequestWithJustification).justification_text || "Unknown";
      reasonCounts[reasonText] = (reasonCounts[reasonText] || 0) + 1;
    });

    const data: ChartDataItemReason[] = Object.entries(reasonCounts)
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count); // Sort by count descending
    
    return { chartDataReason: data };
  }, [requests, activeTab]);

  const handleDownload = useCallback(() => {
    try {
      let csvContent = "";
      let filename = "";

      if (activeTab === "hours") {
        const headers = ['Month', 'Hours'];
        csvContent = [
          headers.join(','),
          ...chartDataHours.map(row => `${row.fullLabel},${row.hours}`)
        ].join('\n');
        filename = 'monthly_overtime_hours.csv';
      } else if (activeTab === "reason") {
        const headers = ['Reason', 'Count'];
        csvContent = [
          headers.join(','),
          ...chartDataReason.map(row => `"${row.reason.replace(/"/g, '\'\'\'\'\'')}",${row.count}`)
        ].join('\n');
        filename = 'monthly_overtime_reasons.csv';
      }

      if (!csvContent) {
        toast.info("No data to download for the current view.");
        return;
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data downloaded successfully');
      logger.error('Downloaded monthly overtime chart data');
    } catch (error) {
      console.error('Failed to download chart data:', error);
      toast.error('Failed to download data');
    }
  }, [chartDataHours, chartDataReason, activeTab]);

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
  }, [handleDownload]);

  const hasDataHours = chartDataHours.some(item => item.hours > 0);
  const hasDataReason = chartDataReason.some(item => item.count > 0);

  const tabsConfig = [
    { id: "hours", label: "Hours" },
    { id: "reason", label: "Reason" }
  ];

  const renderHoursChart = () => (
    <>
      {hasDataHours ? (
        <div className="h-[350px] mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartDataHours} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value) => [`${value} hours`, 'Overtime']}
                labelFormatter={(label, payload) => payload && payload.length ? payload[0].payload.fullLabel : label}
              />
              <Legend />
              <Bar dataKey="hours" name="Overtime Hours" fill="hsl(var(--chart-1))" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[350px] text-center mt-4">
          <p className="text-muted-foreground mb-2">No monthly overtime data available for hours.</p>
        </div>
      )}
    </>
  );

  const renderReasonChart = () => (
    <>
      {hasDataReason ? (
        <div className="h-[400px] mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={chartDataReason} 
              layout="vertical" 
              margin={{ top: 5, right: 30, left: -50, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" />
              <YAxis type="category" dataKey="reason" width={150} interval={0} tick={{fontSize: 12}} />
              <Tooltip formatter={(value) => [`${value} requests`, 'Count']} />
              <Legend />
              <Bar dataKey="count" name="Request Count" fill="hsl(var(--chart-2))" barSize={20}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[350px] text-center mt-4">
          <p className="text-muted-foreground mb-2">No overtime data available for reasons this month.</p>
        </div>
      )}
    </>
  );
  
  const mainChartContent = (
    <div className="mt-4">
      <AnalyticsTabs
        tabs={tabsConfig}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="outline"
      />
      {activeTab === "hours" && renderHoursChart()}
      {activeTab === "reason" && renderReasonChart()}
    </div>
  );
  
  if (standalone) {
    return mainChartContent;
  }
  
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <Button variant="outline" size="icon" onClick={handleDownload} disabled={activeTab === 'hours' ? !hasDataHours : !hasDataReason}>
          <Download className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        {mainChartContent}
      </CardContent>
    </Card>
  );
};

export default MonthlyOvertimeBarChart;
