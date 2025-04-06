
import { useState } from "react"
import DashboardTabs from "@/components/dashboard/DashboardTabs"
import DashboardHeader from "@/components/dashboard/sections/DashboardHeader"
import DashboardOverview from "@/components/dashboard/sections/DashboardOverview"
import DashboardAnalytics from "@/components/dashboard/sections/DashboardAnalytics"
import DashboardReports from "@/components/dashboard/sections/DashboardReports"
import { useDashboardData } from "@/hooks/useDashboardData"
import { useOvertime } from "@/contexts/OvertimeContext"

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview")
  const dashboardData = useDashboardData()
  const { getOvertimeTrend } = useOvertime()
  
  // Early return if no user or data is loading
  if (!dashboardData.user) return null
  
  const dashboardTabs = [
    { id: "overview", label: "Overview" },
    { id: "analytics", label: "Analytics" },
    { id: "reports", label: "Reports" }
  ]
  
  return (
    <div className="space-y-6">
      <DashboardHeader 
        user={dashboardData.user}
        error={dashboardData.error}
        refreshing={dashboardData.refreshing}
        onRefresh={dashboardData.handleRefresh}
      />
      
      <DashboardTabs tabs={dashboardTabs} activeTab={activeTab} onChange={setActiveTab} />
      
      {/* Content based on active tab */}
      {activeTab === "overview" && (
        <DashboardOverview 
          user={dashboardData.user}
          loading={dashboardData.loading}
          stats={dashboardData.stats}
          departmentData={dashboardData.departmentData}
          trendData={dashboardData.trendData}
          pendingRequests={dashboardData.pendingRequests}
          userRequests={dashboardData.userRequests}
          recentRequests={dashboardData.recentRequests}
        />
      )}
      
      {/* Analytics Tab Content */}
      {activeTab === "analytics" && (
        <DashboardAnalytics 
          loading={dashboardData.loading}
          departmentComparison={dashboardData.departmentComparison}
          shiftOvertimeTrends={dashboardData.shiftOvertimeTrends}
          residencyData={dashboardData.residencyData}
          productivityMetrics={dashboardData.productivityMetrics}
        />
      )}
      
      {/* Reports Tab Content */}
      {activeTab === "reports" && <DashboardReports />}
    </div>
  )
}

export default Dashboard
