
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { 
  formatDate, 
  formatTime, 
  formatDatetime, 
  formatHours, 
  getStatusColor,
  canApproveOvertime,
  canEditRequest
} from "@/lib/utils"
import { OvertimeRequest } from "@/types"
import { useAuth } from "@/contexts/AuthContext"

interface RequestDetailProps {
  request: OvertimeRequest
}

export function RequestDetail({ request }: RequestDetailProps) {
  const navigate = useNavigate()
  const { user } = useAuth()
  
  if (!user) return null
  
  const canApprove = canApproveOvertime(user) && request.status === 'pending'
  const canEdit = canEditRequest(user, request)
  
  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Overtime Request Details</CardTitle>
            <CardDescription>
              Request ID: {request.id}
            </CardDescription>
          </div>
          <Badge className={getStatusColor(request.status)}>
            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Employee</h3>
            <p className="text-base">{request.employeeName}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Department</h3>
            <p className="text-base">{request.department}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Date</h3>
            <p className="text-base">{formatDate(request.date)}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Hours</h3>
            <p className="text-base">{formatHours(request.hours)}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Start Time</h3>
            <p className="text-base">{formatTime(request.startTime)}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">End Time</h3>
            <p className="text-base">{formatTime(request.endTime)}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Submitted</h3>
            <p className="text-base">{formatDatetime(request.submittedAt)}</p>
          </div>
          {request.updatedAt && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Last Updated</h3>
              <p className="text-base">{formatDatetime(request.updatedAt)}</p>
            </div>
          )}
        </div>
        
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-1">Justification</h3>
          <p className="text-base p-3 bg-muted rounded-md">{request.justification}</p>
        </div>
        
        {(request.status === 'approved' || request.status === 'rejected') && request.approverName && (
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">
              {request.status === 'approved' ? 'Approved' : 'Rejected'} by {request.approverName}
            </h3>
            {request.approverComment && (
              <p className="text-base p-3 bg-muted rounded-md">{request.approverComment}</p>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Back
        </Button>
        <div className="flex gap-2">
          {canEdit && (
            <Button onClick={() => navigate(`/edit-request/${request.id}`)}>
              Edit
            </Button>
          )}
          {canApprove && (
            <>
              <Button 
                variant="outline" 
                onClick={() => navigate(`/reject/${request.id}`)}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                Reject
              </Button>
              <Button 
                onClick={() => navigate(`/approve/${request.id}`)}
                className="bg-green-600 hover:bg-green-700"
              >
                Approve
              </Button>
            </>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}

export default RequestDetail
