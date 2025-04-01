
import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useOvertime } from "@/contexts/OvertimeContext"
import StatCard from "@/components/dashboard/StatCard"
import DashboardTabs from "@/components/dashboard/DashboardTabs"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import DepartmentOverview from "@/components/dashboard/DepartmentOverview"
import RecentActivity from "@/components/dashboard/RecentActivity"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { 
  Clock,
  AlertCircle,
  DollarSign,
  Users,
  RefreshCw,
  ClipboardList
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import DepartmentComparisonChart from "@/components/analytics/DepartmentComparisonChart"
import ShiftOvertimeChart from "@/components/analytics/ShiftOvertimeChart"
import ResidencyPieChart from "@/components/analytics/ResidencyPieChart"
import ProductivityTrendsChart from "@/components/analytics/ProductivityTrendsChart"
import CostAnalysisChart from "@/components/analytics/CostAnalysisChart"

const Dashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { 
    getUserRequests, 
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getCostAnalysisData,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    refreshRequests,
    loading,
    error
  } = useOvertime()
  
  const [activeTab, setActiveTab] = useState("overview")
  const [refreshing, setRefreshing] = useState(false)
  const [chartsReady, setChartsReady] = useState(true)
  
  if (!user) return null
  
  const stats = getDashboardStats()
  const departmentData = getOvertimeByDepartment()
  const trendData = getOvertimeTrend()
  const productivityMetrics = getProductivityMetrics()
  const costAnalysisData = getCostAnalysisData()
  const departmentComparison = getDepartmentComparison()
  const shiftOvertimeTrends = getShiftOvertimeTrends()
  const residencyData = getResidencyData()
  
  const userRequests = getUserRequests()
  const pendingRequests = getPendingRequests()
  const departmentRequests = getDepartmentRequests()
  
  // Determine which requests to show based on user role
  let recentRequests = userRequests
  
  if (user.role === 'manager' || user.role === 'senior_management' || user.role === 'administrator') {
    recentRequests = [...departmentRequests].sort((a, b) => {
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    })
  }
  
  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshRequests()
    setRefreshing(false)
  }
  
  const dashboardTabs = [
    { id: "overview", label: "Overview" },
    { id: "analytics", label: "Analytics" },
    { id: "reports", label: "Reports" }
  ]
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.name}
          </p>
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>
      
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            {error}. Please try refreshing the page or contact support.
          </AlertDescription>
        </Alert>
      )}
      
      <DashboardTabs tabs={dashboardTabs} activeTab={activeTab} onChange={setActiveTab} />
      
      {/* Content based on active tab */}
      {activeTab === "overview" && (
        <>
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {loading ? (
              <>
                <Skeleton className="h-[120px] w-full rounded-md" />
                <Skeleton className="h-[120px] w-full rounded-md" />
                <Skeleton className="h-[120px] w-full rounded-md" />
                <Skeleton className="h-[120px] w-full rounded-md" />
              </>
            ) : (
              <>
                <StatCard 
                  title="Total Overtime Hours"
                  value={stats.totalHours.toFixed(1)}
                  icon={<Clock className="h-4 w-4" />}
                  trend={{
                    value: stats.totalHoursTrend ? Number(stats.totalHoursTrend.toFixed(1)) : 0,
                    label: "from last month",
                    isPositive: stats.totalHoursTrend ? stats.totalHoursTrend > 0 : undefined
                  }}
                />
                <StatCard 
                  title="Pending Approvals"
                  value={stats.pendingRequests}
                  icon={<ClipboardList className="h-4 w-4" />}
                  trend={{
                    value: 4,
                    label: "since yesterday",
                    isPositive: false
                  }}
                  iconBgClassName="bg-amber-100"
                />
                <StatCard 
                  title="Cost"
                  value={`$${(stats.approvedHours * 25).toLocaleString()}`}
                  icon={<DollarSign className="h-4 w-4" />}
                  trend={{
                    value: stats.approvedHoursTrend ? Number(stats.approvedHoursTrend.toFixed(1)) : 0,
                    label: "from last month",
                    isPositive: stats.approvedHoursTrend ? stats.approvedHoursTrend > 0 : undefined
                  }}
                  iconBgClassName="bg-green-100"
                />
                <StatCard 
                  title="Active Employees"
                  value="573"
                  icon={<Users className="h-4 w-4" />}
                  trend={{
                    value: 201,
                    label: "since last year",
                    isPositive: true
                  }}
                  iconBgClassName="bg-blue-100"
                />
              </>
            )}
          </div>
          
          {/* Main Content - Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <DepartmentOverview data={departmentData} isLoading={loading} />
            
            {/* Right Column - Conditional based on role */}
            {(user.role === 'manager' || user.role === 'senior_management' || user.role === 'administrator') ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Pending Approvals</h2>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigate("/pending-requests")}
                  >
                    View all
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">Overtime requests awaiting your approval</p>
                <PendingApprovalsList requests={pendingRequests} loading={loading} />
              </div>
            ) : (
              <OvertimeStatistics data={trendData} isLoading={loading} />
            )}
          </div>
          
          {/* Bottom Section - Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentActivity requests={recentRequests} />
            {(user.role === 'manager' || user.role === 'senior_management' || user.role === 'administrator') ? (
              <OvertimeStatistics data={trendData} isLoading={loading} />
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">My Requests</h2>
                  <Button 
                    onClick={() => navigate("/submit-request")}
                  >
                    New Request
                  </Button>
                </div>
                <PendingApprovalsList requests={userRequests.filter(req => req.status === 'pending')} loading={loading} />
              </div>
            )}
          </div>
        </>
      )}
      
      {/* Analytics Tab Content */}
      {activeTab === "analytics" && (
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
      )}
      
      {/* Reports Tab Content */}
      {activeTab === "reports" && (
        <div className="p-4 bg-muted rounded-lg text-center">
          <h3 className="text-lg font-medium">Reports Coming Soon</h3>
          <p className="text-muted-foreground">
            This feature is under development and will be available soon.
          </p>
        </div>
      )}
    </div>
  )
}

export default Dashboard
