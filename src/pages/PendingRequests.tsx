
import { useOvertime } from "@/contexts/OvertimeContext"
import RequestTable from "@/components/dashboard/RequestTable"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { useState } from "react"

const PendingRequests = () => {
  const { getPendingRequests, refreshRequests, loading } = useOvertime()
  const [refreshing, setRefreshing] = useState(false)
  
  const pendingRequests = getPendingRequests()
  
  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshRequests()
    setRefreshing(false)
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pending Requests</h1>
          <p className="text-muted-foreground">
            Review and approve pending overtime requests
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
      
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Pending Overtime Requests</CardTitle>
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
