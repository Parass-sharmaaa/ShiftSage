import { useNavigate } from "react-router-dom"
import StatsCards from "./StatsCards"
import DepartmentOverview from "@/components/dashboard/DepartmentOverview"
import RecentActivity from "@/components/dashboard/RecentActivity"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import OvertimeForm from "@/components/overtime/OvertimeForm"
import { PlusCircleIcon } from "lucide-react"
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
                variant="secondary" 
                size="sm"
                className="flex items-center gap-1 shadow-sm px-4 py-2"
                aria-label="View all pending requests"
                onClick={() => navigate("/pending-requests")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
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
            </div>
            <PendingApprovalsList requests={userRequests.filter(req => req.status === 'pending')} loading={loading} />
          </div>
        )}
      </div>
    </>
  )
}

export default DashboardOverview
