
import { useParams, useNavigate } from "react-router-dom"
import { useOvertime } from "@/contexts/OvertimeContext"
import ApprovalForm from "@/components/overtime/ApprovalForm"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"

const ApproveRequest = () => {
  const { requestId } = useParams<{ requestId: string }>()
  const { getOvertimeRequestById } = useOvertime()
  const navigate = useNavigate()
  
  if (!requestId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Approve Request</h1>
          <p className="text-muted-foreground">Invalid request ID</p>
        </div>
        <Button onClick={() => navigate(-1)} variant="outline" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    )
  }
  
  const request = getOvertimeRequestById(requestId)
  
  if (!request) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Approve Request</h1>
          <p className="text-muted-foreground">Request not found</p>
        </div>
        <Button onClick={() => navigate(-1)} variant="outline" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    )
  }
  
  if (request.status !== 'pending') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Approve Request</h1>
          <p className="text-muted-foreground">
            This request has already been {request.status}
          </p>
        </div>
        <Button onClick={() => navigate(-1)} variant="outline" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Approve Request</h1>
          <p className="text-muted-foreground">
            Review and approve overtime request
          </p>
        </div>
        <Button onClick={() => navigate(-1)} variant="outline" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Requests
        </Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Overtime Request Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ApprovalForm request={request} type="approve" />
        </CardContent>
      </Card>
    </div>
  )
}

export default ApproveRequest
