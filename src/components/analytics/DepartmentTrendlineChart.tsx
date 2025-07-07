import React, { useState, useMemo, forwardRef, useImperativeHandle } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { OvertimeRequest } from "@/types";
import { TrendingUp } from "lucide-react";
import { toast } from "sonner";
import logger from '@/lib/logger';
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
      logger.info('[DepartmentTrendlineChart] No data found');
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
    const endDate = new Date(today);
    endDate.setHours(23, 59, 59, 999);
    
    const startDate = new Date(today);
    
    // Handle dashboard filter values or component's own time range
    if (effectiveTimeRange === "all") {
      // For "all", use a very early date to include all data
      startDate.setFullYear(2020, 0, 1); // Start from 2020
    } else if (effectiveTimeRange === "365d") {
      startDate.setDate(startDate.getDate() - 365 + 1);
    } else {
      const selectedOption = timeRangeOptions.find(opt => opt.value === effectiveTimeRange);
      if (selectedOption) {
        startDate.setDate(startDate.getDate() - selectedOption.days + 1);
      } else {
        startDate.setDate(startDate.getDate() - 90); // Default to 90 days
      }
    }
    startDate.setHours(0, 0, 0, 0);

    // Group data by date
    const dataByDate: Record<string, Record<string, number>> = {};
    
    // Filter requests by date range
    const filteredRequests = approvedRequests.filter(req => {
      const date = new Date(req.date || req.submittedAt || req.submitted_at || new Date());
      return date >= startDate && date <= endDate;
    });
    
    filteredRequests.forEach(req => {
      const date = new Date(req.date || req.submittedAt || req.submitted_at || new Date());
      const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD format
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

    // Generate complete date range with zeros for missing dates
    const completeData: Array<Record<string, string | number>> = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      if (dataByDate[dateStr]) {
        // Use existing data
        completeData.push({
          date: dateStr,
          ...dataByDate[dateStr]
        });
      } else {
        // Create data point with zeros for all departments
        const emptyDataPoint: Record<string, string | number> = {
          date: dateStr,
        };
        uniqueDepartments.forEach(dept => {
          emptyDataPoint[dept] = 0;
        });
        completeData.push(emptyDataPoint);
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Check if we have any data to display
    const hasActualData = completeData.length > 0 && uniqueDepartments.length > 0;
    
    return {
      chartData: completeData,
      departments: uniqueDepartments,
      chartConfig: config,
      hasData: hasActualData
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
    } catch (error) {
      logger.error('Failed to download chart data:', error);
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
