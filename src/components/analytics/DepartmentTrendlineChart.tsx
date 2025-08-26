import React, { useState, useMemo, forwardRef, useImperativeHandle } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { TrendingUp } from "lucide-react";
import { toast } from "sonner";
;
import { cn } from "@/lib/utils";
import ExportButton from "@/components/ui/ExportButton";
import InteractiveBarChart from "@/components/ui/InteractiveBarChart";
import { TimeRangeOption } from "@/lib/chartTheme";
import { ChartConfig } from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DashboardFilters {
  timeRange: string;
  departments: string[];
  statuses: string[];
}

interface DepartmentTrendlineChartProps {
  requests: OvertimeRequest[];
  title?: string;
  isLoading?: boolean;
  standalone?: boolean;
  filters?: DashboardFilters;
}

interface DepartmentTrendlineChartHandle {
  download: () => void;
}

const timeRangeOptions: TimeRangeOption[] = [
  { value: "7d", label: "Last 7 days", days: 7 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "90d", label: "Last 3 months", days: 90 },
  { value: "365d", label: "Last year", days: 365 },
  { value: "calendar_month", label: "Current Month", days: 30 },
  { value: "last_calendar_month", label: "Last Month", days: 30 },
  { value: "all", label: "All Time", days: 0 },
];

const DepartmentTrendlineChart = forwardRef<DepartmentTrendlineChartHandle, DepartmentTrendlineChartProps>(
  function DepartmentTrendlineChart(
    {
      requests,
      title = "Department Overtime Distribution",
      isLoading = false,
      standalone = false,
      filters
    },
    ref
  ) {
  const [timeRange, setTimeRange] = useState("30d");
  
  // Use filters.timeRange when available (dashboard mode), otherwise use internal state (standalone mode)
  const effectiveTimeRange = filters?.timeRange || timeRange;

  // Process data for the chart
  const { chartData, departments, chartConfig, hasData } = useMemo(() => {
    // Check if we have valid requests data
    if (!requests || requests.length === 0) {
      return {
        chartData: [],
        departments: [],
        chartConfig: {} as ChartConfig,
        hasData: false
      };
    }
    
    // Only include approved requests
    const approvedRequests = requests.filter(req => req.status === 'approved');
    
    if (approvedRequests.length === 0) {
      return {
        chartData: [],
        departments: [],
        chartConfig: {} as ChartConfig,
        hasData: false
      };
    }
    
    // Get all unique departments
    const uniqueDepartments = Array.from(new Set(approvedRequests.map(req => 
      req.department ? req.department : 'Unassigned'
    )));

    // Create chart config for departments
    const config: ChartConfig = {
      hours: {
        label: "Hours",
      },
    };

    // Add departments to config with colors
    const chartColors = [
      "hsl(var(--chart-1))",
      "hsl(var(--chart-2))", 
      "hsl(var(--chart-3))",
      "hsl(var(--chart-4))",
      "hsl(var(--chart-5))",
      "hsl(var(--chart-6))",
      "hsl(var(--chart-7))",
    ];

    uniqueDepartments.forEach((dept, index) => {
      config[dept] = {
        label: dept,
        color: chartColors[index % chartColors.length],
      };
    });

    // Calculate date range based on effectiveTimeRange filter
    const today = new Date();
    let startDate = new Date(today);
    let endDate = new Date(today);
    
    // Handle dashboard filter values or component's own time range
    if (effectiveTimeRange === "all") {
      // For "all", dynamically find the earliest date from actual data
      if (approvedRequests.length > 0) {
        // Filter out requests with invalid dates before calculating minimum
        const validDates = approvedRequests
          .filter(req => req.date && !isNaN(new Date(req.date).getTime()))
          .map(req => new Date(req.date).getTime());
        
        if (validDates.length > 0) {
          const earliestDate = new Date(Math.min(...validDates));
          startDate.setTime(earliestDate.getTime());
        } else {
          // Fallback to a reasonable default if no valid dates
          startDate.setFullYear(today.getFullYear() - 1, 0, 1); // 1 year ago
        }
      } else {
        // Fallback to a reasonable default if no data
        startDate.setFullYear(today.getFullYear() - 1, 0, 1); // 1 year ago
      }
    } else if (effectiveTimeRange === "365d") {
      startDate.setDate(startDate.getDate() - 365 + 1);
    } else if (effectiveTimeRange === "calendar_month") {
      // Current calendar month (1st to last day)
      startDate.setDate(1);
      endDate.setDate(endDate.getDate()); // Keep end date as today
    } else if (effectiveTimeRange === "last_calendar_month") {
      // Previous calendar month - Set start to 1st day and end to last day of previous month
      startDate.setMonth(startDate.getMonth() - 1, 1);
      endDate.setMonth(endDate.getMonth() - 1);
      endDate.setDate(0); // This correctly sets to last day of previous month
    } else {
      const selectedOption = timeRangeOptions.find(opt => opt.value === effectiveTimeRange);
      if (selectedOption) {
        startDate.setDate(startDate.getDate() - selectedOption.days + 1);
      } else {
        startDate.setDate(startDate.getDate() - 90); // Default to 90 days
      }
    }
    
    // Ensure dates are properly bounded and valid
    if (startDate > endDate) {
      // If start date is after end date, swap them
      [startDate, endDate] = [endDate, startDate];
    }
    
    // Ensure we don't go beyond today for future dates
    if (endDate > today) {
      endDate.setTime(today.getTime());
    }
    
    // Ensure start date is not before a reasonable limit (e.g., 5 years ago)
    const minDate = new Date(today.getFullYear() - 5, 0, 1);
    if (startDate < minDate) {
      startDate.setTime(minDate.getTime());
    }
    
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    // Group data by date or month depending on range
    const dataByDate: Record<string, Record<string, number>> = {};
    
    // Filter requests by date range - use the actual overtime date, not submission date
    const filteredRequests = approvedRequests.filter(req => {
      // Always use req.date as it represents the actual overtime date
      if (!req.date) return false;
      
      const date = new Date(req.date);
      // Check if the date is valid
      if (isNaN(date.getTime())) return false;
      
      return date >= startDate && date <= endDate;
    });
    
    // Process filtered requests
    filteredRequests.forEach(req => {
      const date = new Date(req.date);
      // For very long ranges (all, 365d), aggregate monthly to keep dataset small
      const isLongRange = effectiveTimeRange === 'all' || effectiveTimeRange === '365d';
      const dateKey = isLongRange
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        : date.toISOString().split('T')[0];
      const department = req.department || 'Unassigned';
      const hours = typeof req.hours === 'number' ? req.hours : 0;
      
      if (!dataByDate[dateKey]) {
        dataByDate[dateKey] = {};
        uniqueDepartments.forEach(dept => {
          dataByDate[dateKey][dept] = 0;
        });
      }
      
      dataByDate[dateKey][department] = (dataByDate[dateKey][department] || 0) + hours;
    });

    // Generate complete range with all dates/months - ONLY within the selected range
    const completeData: Array<Record<string, string | number>> = [];
    const isLongRange = effectiveTimeRange === 'all' || effectiveTimeRange === '365d';
    const isCalendarMonth = effectiveTimeRange === 'calendar_month' || effectiveTimeRange === 'last_calendar_month';
    
    if (isLongRange) {
      // Monthly buckets from start to end - ensure ALL months are included
      const iter = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      const endMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
      
      while (iter <= endMonth) {
        const key = `${iter.getFullYear()}-${String(iter.getMonth() + 1).padStart(2, '0')}`;
        const row: Record<string, string | number> = { date: key };
        
        // Initialize all departments with 0 hours for this month
        uniqueDepartments.forEach(dept => {
          row[dept] = dataByDate[key]?.[dept] || 0;
        });
        
        completeData.push(row);
        iter.setMonth(iter.getMonth() + 1);
      }
    } else if (isCalendarMonth) {
      // For calendar months, only show dates within the selected month
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];
        const row: Record<string, string | number> = { date: dateStr };
        
        // Initialize all departments with 0 hours for this date
        uniqueDepartments.forEach(dept => {
          row[dept] = dataByDate[dateStr]?.[dept] || 0;
        });
        
        completeData.push(row);
        currentDate.setDate(currentDate.getDate() + 1);
      }
    } else {
      // Daily buckets for other ranges
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];
        const row: Record<string, string | number> = { date: dateStr };
        
        // Initialize all departments with 0 hours for this date
        uniqueDepartments.forEach(dept => {
          row[dept] = dataByDate[dateStr]?.[dept] || 0;
        });
        
        completeData.push(row);
        currentDate.setDate(currentDate.getDate() + 1);
      }
    }

    // Filter out empty date entries to prevent showing unnecessary empty dates
    const filteredCompleteData = completeData.filter(row => {
      // Check if any department has data for this date
      return uniqueDepartments.some(dept => {
        const value = row[dept];
        return typeof value === 'number' && value > 0;
      });
    });

    return {
      chartData: filteredCompleteData.length > 0 ? filteredCompleteData : completeData, // Fallback to complete data if filtered is empty
      departments: uniqueDepartments,
      chartConfig: config,
      hasData: completeData.length > 0
    };
  }, [requests, effectiveTimeRange]);

  const handleDownload = () => {
    try {
      // Create CSV content
      const headers = ['Date', ...departments];
      const csvContent = [
        headers.join(','),
        ...chartData.map(item => {
          const deptValues = departments.map(dept => typeof item[dept] === 'number' ? item[dept] : 0);
          return [item.date, ...deptValues].join(',');
        })
      ].join('\n');
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `department_trends_${effectiveTimeRange}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data downloaded successfully');
    } catch {
      
      toast.error('Failed to download data');
    }
  };

  // Find the department with the highest growth
  const topDepartment = useMemo(() => {
    if (!hasData || departments.length === 0 || chartData.length < 2) return null;
    
    const growthByDept = departments.map(dept => {
      const firstValue = typeof chartData[0]?.[dept] === 'number' ? chartData[0][dept] as number : 0;
      const lastValue = typeof chartData[chartData.length - 1]?.[dept] === 'number' ? chartData[chartData.length - 1][dept] as number : 0;
      return {
        department: dept,
        growth: lastValue - firstValue
      };
    });
    
    return growthByDept.sort((a, b) => b.growth - a.growth)[0];
  }, [chartData, departments, hasData]);

  useImperativeHandle(ref, () => ({
    download: handleDownload
  }));

  // Chart content that will be used in both standalone and card modes
  const chartContent = (
    <div className={cn("h-80", isLoading ? "opacity-50" : "")}>
      <InteractiveBarChart
        data={chartData}
        config={chartConfig}
        dataKeys={departments}
        dateKey="date"
        timeRangeOptions={timeRangeOptions}
        defaultTimeRange="90d"
        onTimeRangeChange={setTimeRange}
        height={320}
        showTimeRangeSelector={false} // We'll handle this in the header
        showLegend={true}
        isLoading={isLoading}
        emptyStateMessage="No overtime trend data available"
        emptyStateSubMessage="Submit and approve overtime requests to see department trends"
        stacked={true}
        hideLabel={false}
      />
    </div>
  );

  // Render with or without Card container based on standalone prop
  if (standalone) {
    return chartContent;
  }

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 border-b py-4 px-6">
        <CardTitle className="text-xl font-bold text-left">
          {title}
        </CardTitle>
        <div className="flex items-center gap-2 ml-auto">
          {!standalone && !filters && (
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger
                className="w-[160px] rounded-lg"
                aria-label="Select time range"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {timeRangeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value} className="rounded-lg">
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <ExportButton onClick={handleDownload} disabled={!hasData || isLoading} />
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6 pb-2">
        {chartContent}
      </CardContent>
      {topDepartment && topDepartment.growth > 0 && (
        <CardFooter className="flex-col items-start gap-2 text-sm pt-4">
          <div className="flex gap-2 font-medium leading-none">
            {topDepartment.department} shows highest growth trend
            <TrendingUp className="h-4 w-4" />
          </div>
          <div className="leading-none text-muted-foreground">
            Showing overtime trends across {departments.length} departments for {effectiveTimeRange}
          </div>
        </CardFooter>
      )}
    </Card>
  );
});

export default DepartmentTrendlineChart;
