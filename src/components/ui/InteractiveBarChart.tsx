import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, TooltipProps } from 'recharts';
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
import { TimeRangeOption, filterChartDataByDateRange } from "@/lib/chartTheme";
import { TimeRange } from "@/types/enums";

export interface InteractiveBarChartProps {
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
  tooltipFormatter?: (value: any, name: string, entry: any) => [string, string] | null;
  customTooltip?: React.ReactElement;
  customLegend?: React.ReactElement;
  stacked?: boolean;
  hideLabel?: boolean;
}

const defaultTimeRangeOptions: TimeRangeOption[] = [
  { value: TimeRange.SEVEN_DAYS, label: "Last 7 days", days: 7 },
  { value: TimeRange.THIRTY_DAYS, label: "Last 30 days", days: 30 },
  { value: TimeRange.NINETY_DAYS, label: "Last 3 months", days: 90 },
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

export const InteractiveBarChart: React.FC<InteractiveBarChartProps> = ({
  data,
  config,
  dataKeys,
  dateKey = "date",
  timeRangeOptions = defaultTimeRangeOptions,
  defaultTimeRange = TimeRange.NINETY_DAYS,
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
  tooltipFormatter,
  customTooltip,
  customLegend,
  stacked = true,
  hideLabel = false,
}) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState(defaultTimeRange);

  const handleTimeRangeChange = (value: string) => {
    setSelectedTimeRange(value);
    onTimeRangeChange?.(value);
  };

  // Use shared date filtering logic
  const filteredData = useMemo(() => {
    return filterChartDataByDateRange({
      data,
      selectedTimeRange,
      timeRangeOptions,
      dateKey,
      dataKeys,
      showTimeRangeSelector
    });
  }, [data, selectedTimeRange, timeRangeOptions, dateKey, showTimeRangeSelector, dataKeys]);

  const hasData = filteredData && filteredData.length > 0;

  const renderChart = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="h-full"
      style={{ willChange: "opacity" }}
    >
      {!hasData ? (
        <div className="flex items-center justify-center h-full flex-col">
          <p className="text-muted-foreground">{emptyStateMessage}</p>
          <p className="text-xs mt-2 text-muted-foreground">{emptyStateSubMessage}</p>
        </div>
      ) : (
        <ChartContainer config={config} className={cn("aspect-auto w-full", `h-[${height}px]`)}>
          <BarChart accessibilityLayer data={filteredData}>
            <XAxis
              dataKey={dateKey}
              tickLine={false}
              tickMargin={10}
              axisLine={true}
              tickFormatter={dateFormatter}
            />
            <YAxis
              tickLine={false}
              axisLine={true}
              tickMargin={8}
              tickFormatter={(value) => `${value}`}
            />
            <ChartTooltip 
              content={customTooltip ? customTooltip : (
                <ChartTooltipContent 
                  hideLabel={hideLabel}
                  labelFormatter={tooltipLabelFormatter}
                  formatter={tooltipFormatter}
                />
              )} 
            />
            {showLegend && <ChartLegend content={customLegend ? customLegend : <ChartLegendContent />} />}
            {dataKeys.map((key, index) => {
              // Get color from chart config, fallback to CSS custom property
              const colorFromConfig = config[key]?.color;
              const fillColor = colorFromConfig || `var(--color-${key})`;
              
              return (
                <Bar
                  key={key}
                  dataKey={key}
                  stackId={stacked ? "a" : undefined}
                  fill={fillColor}
                  radius={
                    stacked 
                      ? index === 0 
                        ? [0, 0, 4, 4] 
                        : index === dataKeys.length - 1 
                          ? [4, 4, 0, 0] 
                          : [0, 0, 0, 0]
                      : [4, 4, 0, 0]
                  }
                />
              );
            })}
          </BarChart>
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

export default InteractiveBarChart; 