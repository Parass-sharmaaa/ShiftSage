import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { logger } from '@/utils/logger';

interface DepartmentTrendlineChartProps {
  requests: OvertimeRequest[];
  title?: string;
  description?: string;
}

// Define chart colors for departments
const DEPARTMENT_COLORS = {
  'Engineering': 'hsl(var(--chart-1))',
  'Production': 'hsl(var(--chart-2))',
  'Design': 'hsl(var(--chart-3))',
  'Marketing': 'hsl(var(--chart-4))',
  'Sales': 'hsl(var(--chart-5))',
  'HR': 'hsl(var(--chart-6))',
  'Finance': 'hsl(var(--chart-7))',
  'Operations': 'hsl(var(--chart-8))',
  'Quality': 'hsl(var(--chart-9))',
  'IT': 'hsl(var(--chart-10))'
};

const DepartmentTrendlineChart = ({
  requests,
  title = "Overtime Trends",
  description = "Approved overtime requests by department"
}: DepartmentTrendlineChartProps) => {
  // Process data for the chart
  const { chartData, departments, trendPercentage } = useMemo(() => {
    // Check if we have valid requests data
    if (!requests || requests.length === 0) {
      // Create sample data if no requests exist
      logger.log('[DepartmentTrendlineChart] No data found, creating sample data');
      
      // Create sample departments
      const sampleDepartments = ['Engineering', 'Production', 'Design', 'Marketing'];
      
      // Generate sample data for the last 6 months
      const today = new Date();
      const months = [];
      
      // Create month labels
      for (let i = 5; i >= 0; i--) {
        const date = new Date(today);
        date.setMonth(today.getMonth() - i);
        months.push(date.toLocaleString('default', { month: 'short' }));
      }
      
      // Generate sample chart data
      const sampleData = months.map(month => {
        const dataPoint: Record<string, any> = { month };
        
        // Add random values for each department
        sampleDepartments.forEach(dept => {
          dataPoint[dept] = Math.floor(Math.random() * 20) + 5; // 5-25 hours
        });
        
        return dataPoint;
      });
      
      return {
        chartData: sampleData,
        departments: sampleDepartments,
        trendPercentage: 12.5 // Sample trend percentage
      };
    }
    
    // Only include approved requests
    const approvedRequests = requests.filter(req => req.status === 'approved');
    
    // Get all unique departments and ensure proper naming
    const uniqueDepartments = Array.from(new Set(approvedRequests.map(req => {
      // Use a more descriptive name for missing departments
      return req.department ? req.department : 'Unassigned';
    })));
    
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
    
    // Aggregate data
    approvedRequests.forEach(req => {
      if (!req.date) return;
      
      const date = new Date(req.date);
      const month = date.toLocaleString('default', { month: 'short' });
      const dept = req.department || 'Unknown';
      
      // Only include data from the last 6 months
      if (months.includes(month) && uniqueDepartments.includes(dept)) {
        monthlyData[month][dept] = (monthlyData[month][dept] || 0) + req.hours;
      }
    });
    
    // Convert to chart data format
    type DepartmentChartEntry = { month: string } & Record<string, number>;
const data: DepartmentChartEntry[] = months.map(month => {
  const entry: DepartmentChartEntry = { month } as DepartmentChartEntry;
  uniqueDepartments.forEach(dept => {
    entry[dept] = Number(monthlyData[month][dept]) || 0;
  });
  return entry;
});
    
    // Calculate trend percentage (simplified example)
    let trendPercentage = 3.7; // Default value
    if (data.length >= 2) {
      const firstMonth = data[0];
      const lastMonth = data[data.length - 1];
      
      let firstTotal = 0;
      let lastTotal = 0;
      
      uniqueDepartments.forEach(dept => {
        firstTotal += firstMonth[dept] || 0;
        lastTotal += lastMonth[dept] || 0;
      });
      
      if (firstTotal > 0) {
        trendPercentage = parseFloat((((lastTotal - firstTotal) / firstTotal) * 100).toFixed(1));
      }
    }
    
    return { 
      chartData: data, 
      departments: uniqueDepartments,
      trendPercentage: trendPercentage
    };
  }, [requests]);
  
  const handleDownload = () => {
    try {
      // Create CSV content
      const headers = ['Month', ...departments];
      const csvContent = [
        headers.join(','),
        ...chartData.map(row => {
          return [
            row.month,
            ...departments.map(dept => row[dept])
          ].join(',');
        })
      ].join('\n');
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'department_overtime_trends.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data downloaded successfully');
      logger.log('Downloaded department trends chart data');
    } catch (error) {
      logger.error('Failed to download chart data:', error);
      toast.error('Failed to download data');
    }
  };
  
  // Check if we have any data to display
  const hasData = chartData.some(item => {
    return departments.some(dept => item[dept] > 0);
  });
  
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
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
              >
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                {departments.map((dept, index) => (
                  <Line
                    key={dept}
                    type="monotone"
                    dataKey={dept}
                    name={dept}
                    stroke={DEPARTMENT_COLORS[dept as keyof typeof DEPARTMENT_COLORS] || `hsl(${index * 36}, 70%, 50%)`}
                    activeDot={{ r: 8 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[350px] text-center">
            <p className="text-muted-foreground mb-2">No overtime trend data available</p>
            <p className="text-sm text-muted-foreground">Submit overtime requests to see trends</p>
          </div>
        )}

      </CardContent>
    </Card>
  );
};

export default DepartmentTrendlineChart;
