import React from "react";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, XAxis } from "recharts";

interface StackedBarChartProps<T = unknown> {
  data: T[];
  config: ChartConfig;
  dataKeys: string[];
  xAxisKey: string;
  xAxisFormatter?: (value: unknown) => string;
  tooltipFormatter?: (value: unknown, name: string, item: unknown, index: number) => React.ReactNode;
  height?: number;
  className?: string;
}

export function StackedBarChart({
  data,
  config,
  dataKeys,
  xAxisKey,
  xAxisFormatter,
  tooltipFormatter,
  height = 300,
  className,
}: StackedBarChartProps) {
  return (
    <ChartContainer config={config} height={height} className={className}>
      <BarChart accessibilityLayer data={data}>
        <XAxis
          dataKey={xAxisKey}
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={xAxisFormatter}
        />
        {dataKeys.map((key, index) => (
          <Bar
            key={key}
            dataKey={key}
            stackId="a"
            fill={`var(--color-${key})`}
            radius={
              index === 0
                ? [4, 4, 0, 0]
                : index === dataKeys.length - 1
                ? [0, 0, 4, 4]
                : [0, 0, 0, 0]
            }
          />
        ))}
        <ChartTooltip
          content={
            <ChartTooltipContent
              hideLabel
              formatter={tooltipFormatter}
            />
          }
          cursor={false}
        />
      </BarChart>
    </ChartContainer>
  );
}
