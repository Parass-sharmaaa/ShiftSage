
import { useNavigate } from "react-router-dom"
import StatsCards from "./StatsCards"
import DepartmentOverview from "@/components/dashboard/DepartmentOverview"
import RecentActivity from "@/components/dashboard/RecentActivity"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import { Button } from "@/components/ui/button"
import { DashboardStats, OvertimeByDepartment, OvertimeTrend, OvertimeRequest, User } from "@/types"

interface DashboardOverviewProps {
  user: User
  loading: boolean
  stats: DashboardStats
  departmentData: OvertimeByDepartment[]
  trendData: OvertimeTrend[]
  pendingRequests: OvertimeRequest[]
  userRequests: OvertimeRequest[]
  recentRequests: OvertimeRequest[]
}

const DashboardOverview = ({
  user,
  loading,
  stats,
  departmentData,
  trendData,
  pendingRequests,
  userRequests,
  recentRequests
}: DashboardOverviewProps) => {
  const navigate = useNavigate()
  // Updated role check to use valid roles
  const isManager = user.role === 'plant_manager' || user.role === 'super_admin'
  
  return (
    <>
      {/* Stats Cards */}
      <StatsCards loading={loading} stats={stats} />
      
      {/* Main Content - Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <DepartmentOverview data={departmentData} isLoading={loading} />
        
        {/* Right Column - Conditional based on role */}
        {isManager ? (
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
        {isManager ? (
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
  )
}

export default DashboardOverview
