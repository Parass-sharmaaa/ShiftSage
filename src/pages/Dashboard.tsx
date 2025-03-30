
import { useAuth } from "@/contexts/AuthContext"
import { useOvertime } from "@/contexts/OvertimeContext"
import StatCard from "@/components/dashboard/StatCard"
import RequestTable from "@/components/dashboard/RequestTable"
import { 
  ClockIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  HourglassIcon 
} from "lucide-react"

const Dashboard = () => {
  const { user } = useAuth()
  const { 
    getUserRequests, 
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats 
  } = useOvertime()
  
  if (!user) return null
  
  const stats = getDashboardStats()
  
  const userRequests = getUserRequests().slice(0, 5)
  const pendingRequests = getPendingRequests().slice(0, 5)
  const departmentRequests = getDepartmentRequests().slice(0, 5)
  
  // Determine which requests to show based on user role
  let recentRequests = userRequests
  let recentRequestsTitle = "My Recent Requests"
  
  if (user.role === 'manager') {
    recentRequests = departmentRequests
    recentRequestsTitle = "Recent Department Requests"
  } else if (user.role === 'senior_management' || user.role === 'administrator') {
    recentRequests = pendingRequests
    recentRequestsTitle = "Recent Pending Requests"
  }
  
  const showActionColumn = user.role !== 'employee'
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user.name}
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Hours"
          value={stats.totalHours.toFixed(1)}
          description="Total overtime hours"
          icon={<ClockIcon className="h-4 w-4" />}
        />
        <StatCard 
          title="Pending Requests"
          value={stats.pendingRequests}
          description="Awaiting approval"
          icon={<HourglassIcon className="h-4 w-4" />}
          valueClassName="text-amber-600"
        />
        <StatCard 
          title="Approved Hours"
          value={stats.approvedHours.toFixed(1)}
          description="Approved overtime hours"
          icon={<CheckCircleIcon className="h-4 w-4" />}
          valueClassName="text-green-600"
        />
        <StatCard 
          title="Rejected Requests"
          value={stats.rejectedRequests}
          description="Declined overtime requests"
          icon={<XCircleIcon className="h-4 w-4" />}
          valueClassName="text-red-600"
        />
      </div>
      
      <RequestTable 
        requests={recentRequests} 
        title={recentRequestsTitle}
        showActions={showActionColumn}
      />
    </div>
  )
}

export default Dashboard
