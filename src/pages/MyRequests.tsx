
import { useState } from "react"
import { useOvertime } from "@/contexts/OvertimeContext"
import { Button } from "@/components/ui/button"
import RequestTable from "@/components/dashboard/RequestTable"
import { Link } from "react-router-dom"
import { PlusIcon } from "lucide-react"
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs"

const MyRequests = () => {
  const [activeTab, setActiveTab] = useState("all")
  const { getUserRequests } = useOvertime()
  
  const allRequests = getUserRequests()
  const pendingRequests = allRequests.filter(request => request.status === 'pending')
  const approvedRequests = allRequests.filter(request => request.status === 'approved')
  const rejectedRequests = allRequests.filter(request => request.status === 'rejected')
  
  let requests = allRequests
  if (activeTab === "pending") {
    requests = pendingRequests
  } else if (activeTab === "approved") {
    requests = approvedRequests
  } else if (activeTab === "rejected") {
    requests = rejectedRequests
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
        <Button asChild>
          <Link to="/submit-request">
            <PlusIcon className="h-4 w-4 mr-2" />
            New Request
          </Link>
        </Button>
      </div>
      
      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">
            All Requests
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {allRequests.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending
            <span className="ml-2 rounded-full bg-yellow-100 text-yellow-800 px-2 py-0.5 text-xs">
              {pendingRequests.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved
            <span className="ml-2 rounded-full bg-green-100 text-green-800 px-2 py-0.5 text-xs">
              {approvedRequests.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected
            <span className="ml-2 rounded-full bg-red-100 text-red-800 px-2 py-0.5 text-xs">
              {rejectedRequests.length}
            </span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <RequestTable requests={allRequests} title="All Overtime Requests" />
        </TabsContent>
        <TabsContent value="pending">
          <RequestTable requests={pendingRequests} title="Pending Overtime Requests" />
        </TabsContent>
        <TabsContent value="approved">
          <RequestTable requests={approvedRequests} title="Approved Overtime Requests" />
        </TabsContent>
        <TabsContent value="rejected">
          <RequestTable requests={rejectedRequests} title="Rejected Overtime Requests" />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default MyRequests
