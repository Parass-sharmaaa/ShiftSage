
// Using snake_case properties instead of camelCase where required

import { Badge } from "@/components/ui/card"
import { CalendarIcon, Clock, FileText, User, Building, XIcon, CheckIcon, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { OvertimeRequest } from "@/types"
import { useNavigate } from "react-router-dom"
import { format } from "date-fns"

interface RequestDetailProps {
  request: OvertimeRequest
  canApprove: boolean
  isVP: boolean
}

const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return format(date, "MMMM d, yyyy");
  } catch (error) {
    return dateString;
  }
};

const RequestDetail = ({ request, canApprove, isVP }: RequestDetailProps) => {
  const navigate = useNavigate();
  
  const requiresVPApproval = request.vp_approval_required;
  const showVPWarning = requiresVPApproval && !isVP;
  const showApproveButton = canApprove && (request.status === "pending" || (isVP && request.status === "pending_vp_approval"));
  
  const isPending = request.status === "pending" || request.status === "pending_vp_approval";
  const isPendingVP = request.status === "pending_vp_approval";
  const isApproved = request.status === "approved";
  const isRejected = request.status === "rejected";
  
  return (
    <div className="space-y-8">
      {/* Status header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">
            Overtime Request: {request.employee_name}
          </h2>
          <p className="text-muted-foreground">
            {request.department} - {formatDate(request.date)}
          </p>
        </div>
        <div className="flex items-center gap-4 self-end md:self-auto">
          {isApproved && (
            <Badge variant="default" className="bg-green-500 hover:bg-green-500 text-white">Approved</Badge>
          )}
          {isRejected && (
            <Badge variant="destructive">Rejected</Badge>
          )}
          {isPending && !isPendingVP && (
            <Badge variant="outline" className="border-amber-500 text-amber-700">Pending</Badge>
          )}
          {isPendingVP && (
            <Badge variant="outline" className="border-purple-500 text-purple-700">Pending VP</Badge>
          )}
        </div>
      </div>
      
      {/* Main content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left column - Request details */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-medium">Request Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  {formatDate(request.date)}
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Hours</p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {request.hours} hours
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Time</p>
                <p>
                  {request.start_time ? `${request.start_time} - ${request.end_time}` : "Not specified"}
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Submitted</p>
                <p>{formatDate(request.submitted_at)}</p>
              </div>
            </div>
            
            <div className="space-y-1 mt-4">
              <p className="text-sm text-muted-foreground">Justification</p>
              <p className="p-3 bg-muted rounded-md">{request.justification}</p>
            </div>
          </div>
        </div>
        
        {/* Right column - Employee & approval info */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium">Employee Information</h3>
            <div className="space-y-4 mt-2">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {request.employee_name}
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Department</p>
                <p className="flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  {request.department}
                </p>
              </div>
            </div>
          </div>
          
          {/* Approval information */}
          {(isApproved || isRejected) && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-medium">Approval Information</h3>
                <div className="space-y-4 mt-2">
                  {request.approver_id && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Approver</p>
                      <p className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        {request.approver_name || "Unknown"}
                      </p>
                    </div>
                  )}
                  
                  {request.approver_comment && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Comment</p>
                      <p className="p-3 bg-muted rounded-md">{request.approver_comment}</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
          
          {/* VP Approval Warning */}
          {showVPWarning && (
            <Alert variant="warning" className="bg-yellow-50 border-yellow-200">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-600">
                This request exceeds the 104-hour monthly limit and requires VP approval.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>
      
      {/* Action buttons */}
      {isPending && (
        <div className="flex justify-end gap-4">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
          
          {showApproveButton && (
            <>
              <Button
                variant="destructive"
                onClick={() => navigate(`/requests/${request.id}/reject`)}
              >
                <XIcon className="mr-2 h-4 w-4" />
                Reject
              </Button>
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => navigate(`/requests/${request.id}/approve`)}
              >
                <CheckIcon className="mr-2 h-4 w-4" />
                Approve
              </Button>
            </>
          )}
        </div>
      )}
      
      {!isPending && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
        </div>
      )}
    </div>
  );
}

export default RequestDetail;
