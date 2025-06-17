import React, { forwardRef, useImperativeHandle } from 'react';
import { Line, LineChart, XAxis, YAxis, Legend } from "recharts";
import { motion } from "framer-motion";
import { toast } from "sonner";
import logger from '@/lib/logger';

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import ExportButton from "@/components/ui/ExportButton";

interface MultiLineChartData {
  [key: string]: string | number;
}

interface MultiLineChartProps {
  data: MultiLineChartData[];
  config: ChartConfig;
  title?: string;
  description?: string;
  isLoading?: boolean;
  standalone?: boolean;
  height?: number;
  xAxisKey: string;
  footerContent?: React.ReactNode;
  className?: string;
  exportFilename?: string;
}

interface MultiLineChartHandle {
  download: () => void;
}

const MultiLineChart = forwardRef<MultiLineChartHandle, MultiLineChartProps>(
  function MultiLineChart(
    {
      data,
      config,
      title = "Multi-Line Chart",
      description, // eslint-disable-line @typescript-eslint/no-unused-vars -- Description parameter kept for interface consistency
      isLoading = false,
      standalone = false,
      height = 320,
      xAxisKey,
      footerContent,
      className = "",
      exportFilename = "chart_data"
    },
    ref
  ) {
    const hasData = data && data.length > 0;

    const handleDownload = () => {
      try {
        if (!hasData) {
          toast.error('No data available to download');
          return;
        }

        // Get all data keys (columns) from the first data item
        const headers = Object.keys(data[0]);
        
        // Create CSV content
        const csvContent = [
          headers.join(','),
          ...data.map(row => 
            headers.map(header => {
              const value = row[header];
              // Handle string values that might contain commas
              return typeof value === 'string' && value.includes(',') 
                ? `"${value}"` 
                : String(value);
            }).join(',')
          )
        ].join('\n');
        
        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `${exportFilename}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        toast.success('Data downloaded successfully');
      } catch (error) {
        logger.error('Failed to download chart data:', error);
        toast.error('Failed to download data');
      }
    };

    useImperativeHandle(ref, () => ({
      download: handleDownload
    }));

    const renderChart = () => (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="h-full"
      >
        {!hasData ? (
          <div className="flex items-center justify-center h-full flex-col">
            <p className="text-muted-foreground">No data available</p>
            <p className="text-xs mt-2">Data will appear when available</p>
          </div>
        ) : (
          <ChartContainer config={config}>
            <LineChart
              accessibilityLayer
              data={data}
              margin={{
                left: 12,
                right: 12,
                top: 12,
                bottom: 12,
              }}
            >
              <XAxis
                dataKey={xAxisKey}
                tickLine={false}
                axisLine={true}
                tickMargin={8}
                stroke="hsl(var(--muted-foreground)/40)"
                tickFormatter={(value) => {
                  // Handle date formatting if the value looks like a date
                  if (typeof value === 'string' && value.includes(' ')) {
                    return value.split(' ')[1] + ' ' + value.split(' ')[0]; // "Jun 4" format
                  }
                  return value;
                }}
              />
              <YAxis
                tickLine={false}
                axisLine={true}
                tickMargin={8}
                stroke="hsl(var(--muted-foreground)/40)"
              />
              <ChartTooltip 
                cursor={false} 
                content={<ChartTooltipContent />} 
              />
              <Legend />
              {Object.keys(config).map((key) => (
                <Line
                  key={key}
                  dataKey={key}
                  name={String(config[key]?.label || key)}
                  type="monotone"
                  stroke={`var(--color-${key})`}
                  strokeWidth={2}
                  dot={(props: { cx?: number; cy?: number; payload?: Record<string, number> }) => {
                    // Hide dots when value is zero or very small
                    if (props.payload && (props.payload[key] === 0 || props.payload[key] < 0.1)) {
                      return null;
                    }
                    return (
                      <circle
                        cx={props.cx}
                        cy={props.cy}
                        r={4}
                        fill={`var(--color-${key})`}
                        strokeWidth={2}
                        stroke={`var(--color-${key})`}
                      />
                    );
                  }}
                  activeDot={{
                    r: 6,
                    stroke: `var(--color-${key})`,
                    strokeWidth: 2,
                  }}
                />
              ))}
            </LineChart>
          </ChartContainer>
        )}
      </motion.div>
    );

    // Chart content that will be used in both standalone and card modes
    const chartContent = (
      <div className={`${className}`} style={{ height }}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-pulse h-64 w-full bg-muted rounded-lg" />
          </div>
        ) : renderChart()}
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
            <ExportButton onClick={handleDownload} disabled={!hasData || isLoading} />
          </div>
        </CardHeader>
        <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6 pb-2">
          {chartContent}
        </CardContent>
        {footerContent && (
          <CardFooter className="flex-col items-start gap-2 text-sm pt-4">
            {footerContent}
          </CardFooter>
        )}
      </Card>
    );
  }
);

export default MultiLineChart;
export type { MultiLineChartProps, MultiLineChartHandle, MultiLineChartData }; 