
import { Clock, AlertCircle, DollarSign, Users, ClipboardList } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import StatCard from "@/components/dashboard/StatCard"
import DepartmentOverview from "@/components/dashboard/DepartmentOverview"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import RecentActivity from "@/components/dashboard/RecentActivity"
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
  const isManager = user.role === 'manager' || user.role === 'senior_management' || user.role === 'administrator'
  
  return (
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
