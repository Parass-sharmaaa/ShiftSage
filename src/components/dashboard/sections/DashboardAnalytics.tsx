
import { memo } from "react"
import DepartmentComparisonChart from "@/components/analytics/DepartmentComparisonChart"
import ShiftOvertimeChart from "@/components/analytics/ShiftOvertimeChart"
import ResidencyPieChart from "@/components/analytics/ResidencyPieChart"
import ProductivityTrendsChart from "@/components/analytics/ProductivityTrendsChart"
import CostAnalysisChart from "@/components/analytics/CostAnalysisChart"
import { DepartmentComparison, ShiftOvertimeTrend, ResidencyData, ProductivityMetric, CostAnalysisData } from "@/types"

interface DashboardAnalyticsProps {
  loading: boolean
  departmentComparison: DepartmentComparison[]
  shiftOvertimeTrends: ShiftOvertimeTrend[]
  residencyData: ResidencyData[]
  productivityMetrics: ProductivityMetric[]
  costAnalysisData: CostAnalysisData[]
}

const DashboardAnalytics = memo(function DashboardAnalytics({
  loading,
  departmentComparison,
  shiftOvertimeTrends,
  residencyData,
  productivityMetrics,
  costAnalysisData
}: DashboardAnalyticsProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6">
        <DepartmentComparisonChart data={departmentComparison} isLoading={loading} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ShiftOvertimeChart data={shiftOvertimeTrends} />
        <ResidencyPieChart data={residencyData} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProductivityTrendsChart data={productivityMetrics} />
        <CostAnalysisChart data={costAnalysisData} />
      </div>
    </div>
  )
});

export default DashboardAnalytics
