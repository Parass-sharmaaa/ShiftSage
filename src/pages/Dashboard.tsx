
import { useAuth } from "@/contexts/AuthContext"
import { useOvertime } from "@/contexts/OvertimeContext"
import StatCard from "@/components/dashboard/StatCard"
import RequestTable from "@/components/dashboard/RequestTable"
import { 
  Clock,
  CheckCircle,
  XCircle,
  HourglassIcon,
  RefreshCw,
  AlertCircle,
  DollarSign,
  Users
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const Dashboard = () => {
  const { user } = useAuth()
  const { 
    getUserRequests, 
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    refreshRequests,
    loading,
    error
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
  
  const handleRefresh = async () => {
    await refreshRequests()
  }
  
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
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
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
              title="Total Hours"
              value={stats.totalHours.toFixed(1)}
              description={`+${stats.totalHoursTrend?.toFixed(1) || 0}% from last month`}
              icon={<Clock className="h-4 w-4" />}
              trend={stats.totalHoursTrend ? {
                value: Math.abs(stats.totalHoursTrend),
                isPositive: stats.totalHoursTrend > 0
              } : undefined}
            />
            <StatCard 
              title="Pending Requests"
              value={stats.pendingRequests}
              description="Awaiting approval"
              icon={<HourglassIcon className="h-4 w-4" />}
            />
            <StatCard 
              title="Approved Hours"
              value={stats.approvedHours.toFixed(1)}
              description={`+${stats.approvedHoursTrend?.toFixed(1) || 0}% from last month`}
              icon={<CheckCircle className="h-4 w-4" />}
              trend={stats.approvedHoursTrend ? {
                value: Math.abs(stats.approvedHoursTrend),
                isPositive: stats.approvedHoursTrend > 0
              } : undefined}
            />
            <StatCard 
              title="Cost"
              value={`$${(stats.approvedHours * 25).toLocaleString()}`}
              description="Estimated overtime cost"
              icon={<DollarSign className="h-4 w-4" />}
            />
          </>
        )}
      </div>
      
      {loading ? (
        <Skeleton className="h-[300px] w-full rounded-md" />
      ) : (
        <RequestTable 
          requests={recentRequests} 
          title={recentRequestsTitle}
          showActions={showActionColumn}
          isLoading={loading}
        />
      )}
    </div>
  )
}

export default Dashboard
