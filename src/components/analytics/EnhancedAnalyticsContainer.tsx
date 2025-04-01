
import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ProductivityMetric, 
  CostAnalysisData, 
  AnalyticsSummary,
  DepartmentComparison,
  ShiftOvertimeTrend,
  ResidencyData
} from "@/types"
import StatMetricCard from "./StatMetricCard"
import AnalyticsTabs from "./AnalyticsTabs"
import ProductivityTrendsChart from "./ProductivityTrendsChart"
import CostAnalysisChart from "./CostAnalysisChart"
import DepartmentComparisonChart from "./DepartmentComparisonChart"
import ShiftOvertimeChart from "./ShiftOvertimeChart"
import ResidencyPieChart from "./ResidencyPieChart"

interface EnhancedAnalyticsContainerProps {
  productivityMetrics: ProductivityMetric[]
  costAnalysisData: CostAnalysisData[]
  analyticsSummary: AnalyticsSummary
  departmentComparison: DepartmentComparison[]
  shiftOvertimeTrends: ShiftOvertimeTrend[]
  residencyData: ResidencyData[]
  chartsReady: boolean
}

const EnhancedAnalyticsContainer = ({
  productivityMetrics,
  costAnalysisData,
  analyticsSummary,
  departmentComparison,
  shiftOvertimeTrends,
  residencyData,
  chartsReady
}: EnhancedAnalyticsContainerProps) => {
  const [activeTab, setActiveTab] = useState("overview")
  
  const mainTabs = [
    { id: "overview", label: "Overview" },
    { id: "analytics", label: "Analytics" },
    { id: "reports", label: "Reports" }
  ]
  
  const [activeSecondaryTab, setActiveSecondaryTab] = useState("overtime_trends")
  
  const secondaryTabs = [
    { id: "overtime_trends", label: "Overtime Trends" },
    { id: "department_analysis", label: "Department Analysis" },
    { id: "cost_analysis", label: "Cost Analysis" },
    { id: "productivity", label: "Productivity" }
  ]
  
  if (!chartsReady) {
    return <div className="h-96 w-full flex items-center justify-center">Loading analytics...</div>
  }
  
  return (
    <div className="space-y-6">
      {/* Main Tabs */}
      <div className="inline-flex items-center rounded-lg bg-muted p-1">
        {mainTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:bg-background/50 hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Analytics Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatMetricCard
          title="Total Overtime Cost"
          value={`$${analyticsSummary.totalOvertimeCost.toLocaleString()}`}
          trend={{
            value: analyticsSummary.totalOvertimeCostTrend,
            label: "from last month",
            isPositive: analyticsSummary.totalOvertimeCostTrend > 0
          }}
          icon="cost"
        />
        <StatMetricCard
          title="Avg. Overtime Hours/Employee"
          value={analyticsSummary.avgOvertimeHoursPerEmployee}
          trend={{
            value: analyticsSummary.avgOvertimeHoursTrend,
            label: "from last month",
            isPositive: analyticsSummary.avgOvertimeHoursTrend > 0
          }}
          icon="hours"
        />
        <StatMetricCard
          title="Productivity Index"
          value={analyticsSummary.productivityIndex}
          trend={{
            value: analyticsSummary.productivityIndexTrend,
            label: "from last month",
            isPositive: analyticsSummary.productivityIndexTrend > 0
          }}
          icon="productivity"
        />
        <StatMetricCard
          title="Overtime Approval Rate"
          value={`${analyticsSummary.overtimeApprovalRate}%`}
          trend={{
            value: analyticsSummary.overtimeApprovalRateTrend,
            label: "since last month",
            isPositive: analyticsSummary.overtimeApprovalRateTrend > 0
          }}
          icon="approval"
        />
      </div>
      
      {/* Secondary Tabs */}
      <div className="border rounded-md overflow-hidden w-fit">
        {secondaryTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSecondaryTab(tab.id)}
            className={`px-6 py-3 text-sm font-medium ${
              activeSecondaryTab === tab.id
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Content based on selected secondary tab */}
      {activeSecondaryTab === "overtime_trends" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ShiftOvertimeChart data={shiftOvertimeTrends} />
          <ResidencyPieChart data={residencyData} />
        </div>
      )}
      
      {activeSecondaryTab === "department_analysis" && (
        <div className="space-y-6">
          <DepartmentComparisonChart data={departmentComparison} />
        </div>
      )}
      
      {activeSecondaryTab === "cost_analysis" && (
        <div className="space-y-6">
          <CostAnalysisChart data={costAnalysisData} />
        </div>
      )}
      
      {activeSecondaryTab === "productivity" && (
        <div className="space-y-6">
          <ProductivityTrendsChart data={productivityMetrics} />
        </div>
      )}
    </div>
  )
}

export default EnhancedAnalyticsContainer
