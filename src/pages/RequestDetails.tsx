
import { useParams, useNavigate } from "react-router-dom"
import { useOvertime } from "@/contexts/OvertimeContext"
import RequestDetail from "@/components/overtime/RequestDetail"
import { Button } from "@/components/ui/button"

const RequestDetails = () => {
  const { requestId } = useParams<{ requestId: string }>()
  const { getOvertimeRequestById } = useOvertime()
  const navigate = useNavigate()
  
  if (!requestId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Request Details</h1>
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
          <h1 className="text-2xl font-bold tracking-tight">Request Details</h1>
          <p className="text-muted-foreground">Request not found</p>
        </div>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Request Details</h1>
        <p className="text-muted-foreground">
          Viewing overtime request information
        </p>
      </div>
      
      <RequestDetail request={request} />
    </div>
  )
}

export default RequestDetails
