import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ProductivityMetric, 
  DepartmentComparison,
  ShiftOvertimeTrend,
  ResidencyData,
} from "@/types"
import StatMetricCard from "./StatMetricCard"

import ProductivityTrendsChart from "./ProductivityTrendsChart"
import DepartmentComparisonChart from "./DepartmentComparisonChart"
import ShiftOvertimeChart from "./ShiftOvertimeChart"
import OvertimeTrendsChart from "./OvertimeTrendsChart"
import ResidencyPieChart from "./ResidencyPieChart"
import EmployeeOvertimeAnalytics from "./EmployeeOvertimeAnalytics"

interface AnalyticsSummary {
  avgOvertimeHoursPerEmployee: number;
  avgOvertimeHoursTrend: number;
  productivityIndex: number;
  productivityIndexTrend: number;
  overtimeApprovalRate: number;
  overtimeApprovalRateTrend: number;
}

interface EnhancedAnalyticsContainerProps {
  productivityMetrics: ProductivityMetric[]
  analyticsSummary: AnalyticsSummary
  departmentComparison: DepartmentComparison[]
  shiftOvertimeTrends: ShiftOvertimeTrend[]
  residencyData: ResidencyData[]
  chartsReady: boolean
}

const EnhancedAnalyticsContainer = ({
  productivityMetrics,
  analyticsSummary,
  departmentComparison,
  shiftOvertimeTrends,
  residencyData,
  chartsReady
}: EnhancedAnalyticsContainerProps) => {
  const [activeSecondaryTab, setActiveSecondaryTab] = useState("overtime_trends")
  
  // Check if user has access to full analytics - now including plant_manager and department_head

  
  // Use a more visually stable loading state with skeleton UI
  if (!chartsReady) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-lg bg-muted/50"></div>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-96 rounded-lg bg-muted/50"></div>
          ))}
        </div>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      {/* Main Tabs - Now using Shadcn UI Tabs component */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-muted p-1 rounded-lg">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="employee_overtime">Employee Overtime</TabsTrigger>
        </TabsList>
        
        {/* Overview Tab Content */}
        <TabsContent value="overview">
          {/* Analytics Summary Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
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
          
          {/* Secondary Tabs - Using native buttons for secondary tabs */}
          <div className="border rounded-md overflow-hidden w-fit mb-6">
            <button
              onClick={() => setActiveSecondaryTab("overtime_trends")}
              className={`px-6 py-3 text-sm font-medium ${
                activeSecondaryTab === "overtime_trends"
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              Overtime Trends
            </button>
            <button
              onClick={() => setActiveSecondaryTab("department_analysis")}
              className={`px-6 py-3 text-sm font-medium ${
                activeSecondaryTab === "department_analysis"
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              Department Analysis
            </button>
            <button
              onClick={() => setActiveSecondaryTab("productivity")}
              className={`px-6 py-3 text-sm font-medium ${
                activeSecondaryTab === "productivity"
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              Productivity
            </button>
          </div>
          
          {/* Content based on selected secondary tab */}
          {activeSecondaryTab === "overtime_trends" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <OvertimeTrendsChart data={shiftOvertimeTrends} />
              <ResidencyPieChart data={residencyData} />
            </div>
          )}
          
          {activeSecondaryTab === "department_analysis" && (
            <div className="space-y-6">
              <DepartmentComparisonChart data={departmentComparison} />
            </div>
          )}
          
          {activeSecondaryTab === "productivity" && (
            <div className="space-y-6">
              <ProductivityTrendsChart data={productivityMetrics} />
            </div>
          )}
        </TabsContent>
        
        {/* Analytics Tab Content */}
        <TabsContent value="analytics">
          <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">Detailed Analytics</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DepartmentComparisonChart data={departmentComparison} />
              <ProductivityTrendsChart data={productivityMetrics} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <OvertimeTrendsChart data={shiftOvertimeTrends} />
              <ShiftOvertimeChart data={shiftOvertimeTrends} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <ResidencyPieChart data={residencyData} />
            </div>
          </div>
        </TabsContent>
        
        {/* Reports Tab Content */}
        <TabsContent value="reports">
          <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">Reports Dashboard</h2>
            <p className="text-muted-foreground mb-6">
              Generate, view and export overtime reports across departments and time periods
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="border rounded-lg p-5 hover:bg-accent transition-colors cursor-pointer">
                <h3 className="font-medium mb-2">Daily Overtime Summary</h3>
                <p className="text-sm text-muted-foreground">View daily overtime distribution by employee and department</p>
              </div>
              <div className="border rounded-lg p-5 hover:bg-accent transition-colors cursor-pointer">
                <h3 className="font-medium mb-2">Department Analysis</h3>
                <p className="text-sm text-muted-foreground">Compare overtime usage across departments</p>
              </div>
              <div className="border rounded-lg p-5 hover:bg-accent transition-colors cursor-pointer">
                <h3 className="font-medium mb-2">Monthly Reports</h3>
                <p className="text-sm text-muted-foreground">Download monthly overtime summaries and trends</p>
              </div>
            </div>
          </div>
        </TabsContent>
        
        {/* Employee Overtime Tab Content */}
        <TabsContent value="employee_overtime">
          <EmployeeOvertimeAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default EnhancedAnalyticsContainer
