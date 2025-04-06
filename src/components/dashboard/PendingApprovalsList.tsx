
import { OvertimeRequest } from "@/types"
import { Avatar } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Check, X, ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { useOvertime } from "@/contexts/OvertimeContext"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/AuthContext"

interface PendingApprovalsListProps {
  requests: OvertimeRequest[]
  loading?: boolean
}

const PendingApprovalsList = ({ requests, loading = false }: PendingApprovalsListProps) => {
  const navigate = useNavigate()
  const { approveOvertimeRequest, rejectOvertimeRequest, approveOvertimeRequestAsVP } = useOvertime()
  const { user } = useAuth()
  const isSuperAdmin = user?.role === 'super_admin'
  
  const handleApprove = async (requestId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    
    const request = requests.find(r => r.id === requestId);
    
    if (isSuperAdmin && (request?.vpApprovalRequired || request?.status === 'pending_vp_approval')) {
      const success = await approveOvertimeRequestAsVP(requestId, "Approved as Super Admin via dashboard")
      if (success) {
        toast.success("Request approved as Super Admin")
      }
    } else {
      const success = await approveOvertimeRequest(requestId, "Approved via dashboard")
      if (success) {
        toast.success("Request approved")
      }
    }
  }
  
  const handleReject = async (requestId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const success = await rejectOvertimeRequest(requestId, "Rejected via dashboard")
    if (success) {
      toast.success("Request rejected")
    }
  }
  
  if (loading) {
    return <div className="text-muted-foreground">Loading pending requests...</div>
  }
  
  if (requests.length === 0) {
    return <div className="text-muted-foreground">No pending requests to display</div>
  }
  
  return (
    <div className="space-y-4">
      {requests.slice(0, 3).map((request) => {
        const requiresVpApproval = request.vpApprovalRequired || request.status === 'pending_vp_approval';
        
        return (
          <Card 
            key={request.id} 
            className={`hover:bg-muted/50 cursor-pointer transition-colors ${requiresVpApproval ? 'border-amber-300 bg-amber-50' : ''}`}
            onClick={() => navigate(`/request/${request.id}`)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <div className="bg-muted h-full w-full rounded-full" />
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{request.employeeName}</h4>
                      {requiresVpApproval && isSuperAdmin && (
                        <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-300">
                          <ShieldAlert className="h-3 w-3 mr-1" />
                          <span>VP Approval</span>
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{request.department}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-sm">{request.hours} hours • {new Date(request.date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm italic mt-1">"{request.justification}"</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="icon" 
                    variant="outline"
                    className="rounded-full h-10 w-10"
                    onClick={(e) => handleReject(request.id, e)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="icon" 
                    className="rounded-full h-10 w-10 bg-green-600 hover:bg-green-700"
                    onClick={(e) => handleApprove(request.id, e)}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
      
      {requests.length > 3 && (
        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => navigate("/pending-requests")}
        >
          View all {requests.length} pending requests
        </Button>
      )}
    </div>
  )
}

export default PendingApprovalsList
