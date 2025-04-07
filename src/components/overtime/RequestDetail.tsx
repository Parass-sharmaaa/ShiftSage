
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
import { formatDate, formatTime, getStatusColor } from "@/lib/utils"
import { OvertimeRequest } from "@/types"
import { useAuth } from "@/contexts/AuthContext"
import { useOvertime } from "@/contexts/overtime"
import { useState } from "react"
import { ApproverCommentForm } from "./ApproverCommentForm"
import { userProfileToUser } from "@/utils/typeAdapters"

interface RequestDetailProps {
  request: OvertimeRequest
  onBack?: () => void
  showActions?: boolean
  showEditButton?: boolean
}

export function RequestDetail({ 
  request,
  onBack,
  showActions = true,
  showEditButton = false
}: RequestDetailProps) {
  const [comment, setComment] = useState("")
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  
  const { user } = useAuth()
  const adaptedUser = userProfileToUser(user)
  const { approveOvertimeRequest, rejectOvertimeRequest, approveOvertimeRequestAsVP } = useOvertime()
  const navigate = useNavigate()
  
  const canApprove = user && ['super_admin', 'hr', 'plant_manager'].includes(user.role) && request.status === 'pending'
  const canApproveAsVP = user && ['super_admin', 'plant_manager'].includes(user.role) && request.status === 'pending_vp_approval'
  
  const handleApprove = async () => {
    if (!user) return
    
    setIsApproving(true)
    try {
      if (request.status === 'pending_vp_approval') {
        await approveOvertimeRequestAsVP(request.id, comment)
      } else {
        await approveOvertimeRequest(request.id, comment)
      }
      
      if (onBack) {
        onBack()
      }
    } finally {
      setIsApproving(false)
    }
  }
  
  const handleReject = async () => {
    if (!user) return
    
    setIsRejecting(true)
    try {
      await rejectOvertimeRequest(request.id, comment)
      
      if (onBack) {
        onBack()
      }
    } finally {
      setIsRejecting(false)
    }
  }
  
  const handleEdit = () => {
    navigate(`/overtime-requests/edit/${request.id}`)
  }
  
  const isPending = ['pending', 'pending_vp_approval'].includes(request.status)
  const statusColor = getStatusColor(request.status)
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-xl">Overtime Request Details</CardTitle>
          <CardDescription>
            Submitted on {formatDate(request.submittedAt)}
          </CardDescription>
        </div>
        <Badge variant={statusColor as any}>
          {request.status === 'pending_vp_approval' ? 'Pending VP Approval' : request.status}
        </Badge>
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
            <p className="text-base">{request.hours}</p>
          </div>
          
          {request.startTime && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Start Time</h3>
              <p className="text-base">{formatTime(request.startTime)}</p>
            </div>
          )}
          
          {request.endTime && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">End Time</h3>
              <p className="text-base">{formatTime(request.endTime)}</p>
            </div>
          )}
        </div>
        
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Justification</h3>
          <div className="bg-muted/50 p-3 rounded-md">
            <p className="text-sm whitespace-pre-wrap">{request.justification}</p>
          </div>
        </div>
        
        {request.approverComment && (
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              {request.status === 'rejected' ? 'Rejection Reason' : 'Approver Comment'}
            </h3>
            <div className="bg-muted/50 p-3 rounded-md">
              <p className="text-sm whitespace-pre-wrap">{request.approverComment}</p>
            </div>
          </div>
        )}
        
        {(canApprove || canApproveAsVP) && isPending && showActions && (
          <ApproverCommentForm 
            comment={comment}
            onChange={setComment}
            onApprove={handleApprove}
            onReject={handleReject}
            isApproving={isApproving}
            isRejecting={isRejecting}
          />
        )}
      </CardContent>
      
      {showActions && (
        <CardFooter className="flex justify-between">
          {onBack && (
            <Button variant="outline" onClick={onBack}>
              Back
            </Button>
          )}
          
          {showEditButton && isPending && user?.id === request.submittedById && (
            <Button onClick={handleEdit}>
              Edit Request
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  )
}
