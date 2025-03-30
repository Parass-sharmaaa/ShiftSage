
import { useParams, useNavigate } from "react-router-dom"
import { useOvertime } from "@/contexts/OvertimeContext"
import ApprovalForm from "@/components/overtime/ApprovalForm"
import { Button } from "@/components/ui/button"

const RejectRequest = () => {
  const { requestId } = useParams<{ requestId: string }>()
  const { getOvertimeRequestById } = useOvertime()
  const navigate = useNavigate()
  
  if (!requestId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reject Request</h1>
          <p className="text-muted-foreground">Invalid request ID</p>
        </div>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    )
  }
  
  const request = getOvertimeRequestById(requestId)
  
  if (!request) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reject Request</h1>
          <p className="text-muted-foreground">Request not found</p>
        </div>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    )
  }
  
  if (request.status !== 'pending') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reject Request</h1>
          <p className="text-muted-foreground">
            This request has already been {request.status}
          </p>
        </div>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reject Request</h1>
        <p className="text-muted-foreground">
          Review and reject overtime request
        </p>
      </div>
      
      <ApprovalForm request={request} type="reject" />
    </div>
  )
}

export default RejectRequest
