
import { useOvertime } from "@/contexts/overtime"
import RequestTable from "@/components/dashboard/RequestTable"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RefreshCw, AlertCircle } from "lucide-react"
import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const PendingRequests = () => {
  console.log("Rendering PendingRequests page")
  const { getPendingRequests, refreshRequests, loading } = useOvertime()
  const { user } = useAuth()
  const [refreshing, setRefreshing] = useState(false)
  
  console.log("PendingRequests: user =", user)
  const pendingRequests = getPendingRequests()
  console.log("PendingRequests: pendingRequests =", pendingRequests)
  
  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshRequests()
    setRefreshing(false)
  }

  // Count VP approval requests (for super_admin)
  const vpApprovalRequests = user?.role === 'super_admin' 
    ? pendingRequests.filter(req => req.vpApprovalRequired || req.status === 'pending_vp_approval')
    : [];
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pending Requests</h1>
          <p className="text-muted-foreground">
            {user?.role === 'super_admin' 
              ? "Review and approve overtime requests that exceed the 104-hour limit"
              : "Review and approve pending overtime requests"}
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
      
      {user?.role === 'super_admin' && vpApprovalRequests.length > 0 && (
        <Alert variant="destructive" className="bg-amber-50 border-amber-300 text-amber-800">
          <AlertCircle className="h-4 w-4 text-amber-800" />
          <AlertTitle>Attention Required</AlertTitle>
          <AlertDescription>
            {vpApprovalRequests.length} overtime {vpApprovalRequests.length === 1 ? 'request' : 'requests'} requiring Super Admin approval
            due to exceeding the 104-hour monthly limit.
          </AlertDescription>
        </Alert>
      )}
      
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>
            {user?.role === 'super_admin' 
              ? "Pending Super Admin Approval"
              : "Pending Overtime Requests"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RequestTable 
            requests={pendingRequests} 
            showActions={true}
            isLoading={loading}
            title="Pending Overtime Requests"
            hideTitle
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default PendingRequests
