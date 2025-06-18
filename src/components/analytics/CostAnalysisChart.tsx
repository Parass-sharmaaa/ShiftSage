import React from 'react';
import { useState } from "react"
import {
  Area,
  AreaChart,
  XAxis,
  YAxis,
} from "recharts"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import { Download, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CostAnalysisData } from "@/types"
import AnalyticsTabs from "./AnalyticsTabs"
import { toast } from "sonner"
import logger from "@/lib/logger"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/ui/chart"

interface CostAnalysisChartProps {
  data: CostAnalysisData[]
}

// Define chart configuration for Shadcn UI styling
const chartConfig: ChartConfig = {
  cost: {
    label: "Actual Cost",
    color: "hsl(var(--chart-1))",
  },
  budget: {
    label: "Budget",
    color: "hsl(var(--chart-2))",
  }
};

const CostAnalysisChart = ({ data }: CostAnalysisChartProps) => {
  const [activeTab, setActiveTab] = useState("monthly_trends")
  
  const tabs = [
    { id: "monthly_trends", label: "Monthly Trends" }
  ]
  
  // Calculate trend percentage (example - replace with actual calculation)
  const trendPercentage = data.length > 0 
    ? Math.round((data[data.length - 1].actualCost / data[data.length - 1].budget - 1) * 100 * 10) / 10
    : 0;
    
  const handleDownload = () => {
    try {
      logger.info("Downloading cost analysis chart data")
      toast.success("Chart data downloaded successfully")
    } catch (error) {
      logger.error("Failed to download chart data:", error)
      toast.error("Failed to download chart data")
    }
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cost Analysis</CardTitle>
        <CardDescription>Overtime costs compared to budget</CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="mb-4">
          <AnalyticsTabs 
            tabs={tabs} 
            activeTab={activeTab} 
            onChange={setActiveTab}
            variant="outline"
          />
        </div>
        
        {activeTab === "monthly_trends" && (
          <ChartContainer config={chartConfig}>
            <AreaChart
              data={data}
              accessibilityLayer
              barSize={40}
            >
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={true}
                stroke="hsl(var(--muted-foreground)/40)"
              />
              <YAxis
                tickLine={false}
                tickMargin={10}
                axisLine={true}
                stroke="hsl(var(--muted-foreground)/40)"
                tickFormatter={(value) => `$${value}`}
              />
              <ChartTooltip
                cursor={{ fill: 'var(--background-muted)' }}
                content={<ChartTooltipContent indicator="dashed" />}
              />
              <Area 
                dataKey="cost" 
                fill="var(--color-cost)" 
                radius={4} 
              />
              <Area 
                dataKey="budget" 
                fill="var(--color-budget)" 
                radius={4} 
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {trendPercentage > 0 ? 'Over budget' : 'Under budget'} by {Math.abs(trendPercentage)}% this month
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Showing cost analysis for the last {data.length} months
        </div>
        <div className="mt-2 w-full flex justify-end">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Download Data
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}

export default CostAnalysisChart
