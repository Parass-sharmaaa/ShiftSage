
import { useState } from "react"
import { OvertimeRequest } from "@/types"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow, format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useOvertime } from "@/contexts/overtime"
import { useAuth } from "@/contexts/auth"
import { Link } from "react-router-dom"
import { ArrowUpRight, CheckCheck, Clock4, ShieldAlert, UserCheck, XCircle } from "lucide-react"
import { toast } from "sonner"
import { cn, getStatusColor } from "@/lib/utils"

interface RequestDetailProps {
  request: OvertimeRequest
}

export function RequestDetail({ request }: RequestDetailProps) {
  const { approveOvertimeRequest, rejectOvertimeRequest, approveOvertimeRequestAsVP } = useOvertime()
  const { user } = useAuth()
  const [rejectReason, setRejectReason] = useState("")
  const [openRejectDialog, setOpenRejectDialog] = useState(false)
  const isSuperAdmin = user?.role === 'super_admin'
  
  const handleApprove = async () => {
    if (isSuperAdmin && request.vpApprovalRequired) {
      const success = await approveOvertimeRequestAsVP(request.id, "Approved as Super Admin")
      if (success) {
        toast.success("Request approved as Super Admin")
      }
    } else {
      const success = await approveOvertimeRequest(request.id, "Approved")
      if (success) {
        toast.success("Request approved")
      }
    }
  }
  
  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error("Please provide a reason for rejection")
      return
    }
    const success = await rejectOvertimeRequest(request.id, rejectReason)
    if (success) {
      toast.success("Request rejected")
    }
    setOpenRejectDialog(false)
  }
  
  const requiresVpApproval = request.vpApprovalRequired || request.status === 'pending_vp_approval';
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Overtime Request Details</CardTitle>
        <CardDescription>
          Viewing overtime request information
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-4">
          <Avatar>
            <AvatarFallback>{request.employeeName.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-lg font-semibold">{request.employeeName}</h3>
            <p className="text-sm text-muted-foreground">{request.department}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Date</Label>
            <p>{format(new Date(request.date), "PPP")}</p>
          </div>
          <div>
            <Label>Hours Requested</Label>
            <p>{request.hours} hours</p>
          </div>
          <div>
            <Label>Shift</Label>
            <p>{request.startTime} - {request.endTime}</p>
          </div>
          <div>
            <Label>Submitted</Label>
            <p>
              {formatDistanceToNow(new Date(request.submittedAt), {
                addSuffix: true,
              })}
            </p>
          </div>
        </div>
        
        <div>
          <Label>Justification</Label>
          <p className="whitespace-pre-line">{request.justification}</p>
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <Label>Status</Label>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className={cn("text-xs font-medium", getStatusColor(request.status))}>
                {request.status}
              </Badge>
              {requiresVpApproval && isSuperAdmin && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <ShieldAlert className="h-4 w-4 text-amber-500" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Requires VP Approval
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </div>
          
          {request.status === "approved" && request.approverId && (
            <div>
              <Label>Approved By</Label>
              <div className="flex items-center space-x-2">
                <UserCheck className="h-4 w-4 text-green-500" />
                <span>{request.approverName || "Admin"}</span>
              </div>
            </div>
          )}
          
          {request.status === "rejected" && (
            <div>
              <Label>Rejected Reason</Label>
              <div className="flex items-start space-x-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span>{request.approverComment || "No reason provided"}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
      
      {request.status === "pending" && (
        <CardFooter className="justify-between">
          <Button variant="outline" asChild>
            <Link to="/overtime">
              Back to Requests
            </Link>
          </Button>
          <div className="flex space-x-2">
            <Button variant="destructive" onClick={() => setOpenRejectDialog(true)}>
              Reject
            </Button>
            <Button onClick={handleApprove}>Approve</Button>
          </div>
        </CardFooter>
      )}
      
      {request.status === "pending_vp_approval" && isSuperAdmin && (
        <CardFooter className="justify-between">
          <Button variant="outline" asChild>
            <Link to="/pending-requests">
              Back to Requests
            </Link>
          </Button>
          <div className="flex space-x-2">
            <Button variant="destructive" onClick={() => setOpenRejectDialog(true)}>
              Reject
            </Button>
            <Button onClick={handleApprove}>Approve as Super Admin</Button>
          </div>
        </CardFooter>
      )}
      
      <Dialog open={openRejectDialog} onOpenChange={setOpenRejectDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to reject this overtime request?
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="rejectionReason">Rejection Reason</Label>
              <Textarea 
                id="rejectionReason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Please provide a reason for rejecting this request"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpenRejectDialog(false)}>
              Cancel
            </Button>
            <Button type="submit" onClick={handleReject}>
              Reject Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
