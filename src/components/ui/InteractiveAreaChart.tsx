import React, { useState, useMemo } from 'react';
import { Area, AreaChart, XAxis, YAxis } from 'recharts';
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface TimeRangeOption {
  value: string;
  label: string;
  days: number;
}

export interface InteractiveAreaChartProps {
  data: Array<Record<string, string | number>>;
  config: ChartConfig;
  dataKeys: string[];
  dateKey?: string;
  timeRangeOptions?: TimeRangeOption[];
  defaultTimeRange?: string;
  onTimeRangeChange?: (timeRange: string) => void;
  height?: number;
  showTimeRangeSelector?: boolean;
  showLegend?: boolean;
  className?: string;
  emptyStateMessage?: string;
  emptyStateSubMessage?: string;
  isLoading?: boolean;
  dateFormatter?: (value: string) => string;
  tooltipLabelFormatter?: (value: string) => string;
}

const defaultTimeRangeOptions: TimeRangeOption[] = [
  { value: "7d", label: "Last 7 days", days: 7 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "90d", label: "Last 3 months", days: 90 },
];

const defaultDateFormatter = (value: string) => {
  const date = new Date(value);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

const defaultTooltipLabelFormatter = (value: string) => {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const InteractiveAreaChart: React.FC<InteractiveAreaChartProps> = ({
  data,
  config,
  dataKeys,
  dateKey = "date",
  timeRangeOptions = defaultTimeRangeOptions,
  defaultTimeRange = "90d",
  onTimeRangeChange,
  height = 320,
  showTimeRangeSelector = true,
  showLegend = true,
  className,
  emptyStateMessage = "No data available",
  emptyStateSubMessage = "Data will appear here once available",
  isLoading = false,
  dateFormatter = defaultDateFormatter,
  tooltipLabelFormatter = defaultTooltipLabelFormatter,
}) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState(defaultTimeRange);

  const handleTimeRangeChange = (value: string) => {
    setSelectedTimeRange(value);
    onTimeRangeChange?.(value);
  };

  // Generate complete date range and merge with existing data
  const filteredData = useMemo(() => {
    if (!data || data.length === 0) {
      return data;
    }

    if (!showTimeRangeSelector) {
      return data;
    }

    const selectedOption = timeRangeOptions.find(opt => opt.value === selectedTimeRange);
    if (!selectedOption) return data;

    const today = new Date();
    const endDate = new Date(today);
    endDate.setHours(23, 59, 59, 999); // End of today
    
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - selectedOption.days + 1); // +1 to include today
    startDate.setHours(0, 0, 0, 0); // Start of day

    // Generate complete date range
    const dateRange: Array<Record<string, string | number>> = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0]; // YYYY-MM-DD format
      
      // Find existing data for this date
      const existingDataPoint = data.find(item => {
        const itemDateStr = new Date(item[dateKey]).toISOString().split('T')[0];
        return itemDateStr === dateStr;
      });

      if (existingDataPoint) {
        // Use existing data
        dateRange.push(existingDataPoint);
      } else {
        // Create data point with zeros for all data keys
        const emptyDataPoint: Record<string, string | number> = {
          [dateKey]: dateStr,
        };
        
        // Set all data keys to 0
        dataKeys.forEach(key => {
          emptyDataPoint[key] = 0;
        });
        
        dateRange.push(emptyDataPoint);
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return dateRange;
  }, [data, selectedTimeRange, timeRangeOptions, dateKey, showTimeRangeSelector, dataKeys]);

  const hasData = filteredData && filteredData.length > 0;

  const renderChart = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full"
    >
      {!hasData ? (
        <div className="flex items-center justify-center h-full flex-col">
          <p className="text-muted-foreground">{emptyStateMessage}</p>
          <p className="text-xs mt-2 text-muted-foreground">{emptyStateSubMessage}</p>
        </div>
      ) : (
        <ChartContainer config={config} className={cn("aspect-auto w-full", `h-[${height}px]`)}>
          <AreaChart data={filteredData}>
            <defs>
              {dataKeys.map((key) => (
                <linearGradient key={`fill${key}`} id={`fill${key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={`var(--color-${key})`}
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor={`var(--color-${key})`}
                    stopOpacity={0.1}
                  />
                </linearGradient>
              ))}
            </defs>
            <XAxis
              dataKey={dateKey}
              tickLine={false}
              axisLine={true}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={dateFormatter}
            />
            <YAxis
              tickLine={false}
              axisLine={true}
              tickMargin={8}
              tickFormatter={(value) => `${value}`}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={tooltipLabelFormatter}
                  indicator="dot"
                />
              }
            />
            {dataKeys.map((key) => (
              <Area
                key={key}
                dataKey={key}
                type="natural"
                fill={`url(#fill${key})`}
                stroke={`var(--color-${key})`}
                stackId="a"
              />
            ))}
            {showLegend && <ChartLegend content={<ChartLegendContent />} />}
          </AreaChart>
        </ChartContainer>
      )}
    </motion.div>
  );

  if (isLoading) {
    return (
      <div className={cn("flex items-center justify-center h-full", className)}>
        <div className="animate-pulse h-64 w-full bg-muted rounded-lg" />
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {showTimeRangeSelector && (
        <div className="flex justify-end">
          <Select value={selectedTimeRange} onValueChange={handleTimeRangeChange}>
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
        </div>
      )}
      <div className={cn(`h-[${height}px]`)}>
        {renderChart()}
      </div>
    </div>
  );
};

export default InteractiveAreaChart; 