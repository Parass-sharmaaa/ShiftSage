
import { useOvertime } from "@/contexts/OvertimeContext"
import RequestTable from "@/components/dashboard/RequestTable"

const PendingRequests = () => {
  const { getPendingRequests } = useOvertime()
  
  const pendingRequests = getPendingRequests()
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pending Requests</h1>
        <p className="text-muted-foreground">
          Review and approve pending overtime requests
        </p>
      </div>
      
      <RequestTable 
        requests={pendingRequests} 
        title="Pending Overtime Requests" 
        showActions={true}
      />
    </div>
  )
}

export default PendingRequests
