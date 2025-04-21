import { useState } from "react"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { Button } from "@/components/ui/button"
import RequestTable from "@/components/dashboard/RequestTable"
import { Link } from "react-router-dom"
import { PlusIcon, RefreshCw } from "lucide-react"
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/contexts/auth"

const MyRequests = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("all")
  const [refreshing, setRefreshing] = useState(false)
  const { getUserRequests, refreshRequests, loading } = useOvertime()
  
  const allRequests = getUserRequests()
  const pendingRequests = allRequests.filter(request => request.status === 'pending')
  const approvedRequests = allRequests.filter(request => request.status === 'approved')
  const rejectedRequests = allRequests.filter(request => request.status === 'rejected')
  const pendingVpRequests = allRequests.filter(request => request.status === 'pending_vp_approval')
  
  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshRequests()
    setRefreshing(false)
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Overtime Requests</h1>
          <p className="text-muted-foreground">
            View and manage your overtime requests
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {/* Hide New Request button for Super Admin/App Owner */}
          {user?.role !== 'super_admin' && user?.role !== 'app_owner' && (
            <Button asChild>
              <Link to="/submit-request">
                <PlusIcon className="h-4 w-4 mr-2" />
                New Request
              </Link>
            </Button>
          )}
        </div>
      </div>
      
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Overtime Requests</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">
                All
                <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
                  {allRequests.length}
                </span>
              </TabsTrigger>
              <TabsTrigger value="pending">
                Pending
                <span className="ml-2 rounded-full bg-status-pending/10 text-status-pending px-2 py-0.5 text-xs">
                  {pendingRequests.length}
                </span>
              </TabsTrigger>
              {user?.role === 'department_head' && (
                <TabsTrigger value="pending_vp">
                  Pending by VP
                  <span className="ml-2 rounded-full bg-purple-100 text-purple-700 px-2 py-0.5 text-xs">
                    {pendingVpRequests.length}
                  </span>
                </TabsTrigger>
              )}
              <TabsTrigger value="approved">
                Approved
                <span className="ml-2 rounded-full bg-status-approved/10 text-status-approved px-2 py-0.5 text-xs">
                  {approvedRequests.length}
                </span>
              </TabsTrigger>
              <TabsTrigger value="rejected">
                Rejected
                <span className="ml-2 rounded-full bg-status-rejected/10 text-status-rejected px-2 py-0.5 text-xs">
                  {rejectedRequests.length}
                </span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="all">
              <RequestTable 
                requests={allRequests} 
                title="My Overtime Requests" 
                hideTitle 
                isLoading={loading} 
              />
            </TabsContent>
            <TabsContent value="pending">
              <RequestTable 
                requests={pendingRequests} 
                title="My Pending Requests" 
                hideTitle 
                isLoading={loading} 
              />
            </TabsContent>
            {user?.role === 'department_head' && (
              <TabsContent value="pending_vp">
                <RequestTable 
                  requests={pendingVpRequests} 
                  title="My Requests Pending by VP" 
                  hideTitle 
                  isLoading={loading} 
                />
              </TabsContent>
            )}
            <TabsContent value="approved">
              <RequestTable 
                requests={approvedRequests} 
                title="My Approved Requests" 
                hideTitle 
                isLoading={loading} 
              />
            </TabsContent>
            <TabsContent value="rejected">
              <RequestTable 
                requests={rejectedRequests} 
                title="My Rejected Requests" 
                hideTitle 
                isLoading={loading} 
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

export default MyRequests
