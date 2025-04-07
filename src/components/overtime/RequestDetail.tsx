
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Clock, FileText, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { OvertimeRequest, OvertimeStatus } from "@/types";
import { getStatusColor } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Link } from "react-router-dom";

interface RequestDetailProps {
  request: OvertimeRequest | null;
}

export function RequestDetail({ request }: RequestDetailProps) {
  if (!request) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Overtime Request</CardTitle>
          <CardDescription>Details of the overtime request</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Not found</AlertTitle>
            <AlertDescription>
              Overtime request not found.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (error) {
      return dateString;
    }
  };

  const formatTime = (timeString: string) => {
    try {
      return format(new Date(`1970-01-01T${timeString}`), 'h:mm a');
    } catch (error) {
      return timeString;
    }
  };

  // Check if this is a VP approval request that's still pending
  const isPendingVpApproval = request.vp_approval_required && request.status === 'pending';
  const displayStatus = isPendingVpApproval ? 'pending_vp_approval' : request.status;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Overtime Request</CardTitle>
        <CardDescription>Details of the overtime request</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium leading-none">Employee</p>
          <p className="text-sm text-muted-foreground">
            <User className="mr-2 inline-block h-4 w-4" />
            {request.employee_name}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium leading-none">Department</p>
          <p className="text-sm text-muted-foreground">{request.department}</p>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium leading-none">Date</p>
          <p className="text-sm text-muted-foreground">{formatDate(request.date)}</p>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium leading-none">Hours</p>
          <p className="text-sm text-muted-foreground">
            <Clock className="mr-2 inline-block h-4 w-4" />
            {request.hours} hours
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium leading-none">Time</p>
          <p className="text-sm text-muted-foreground">
            {formatTime(request.start_time || "")} - {formatTime(request.end_time || "")}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium leading-none">Justification</p>
          <p className="text-sm text-muted-foreground">
            <FileText className="mr-2 inline-block h-4 w-4" />
            {request.justification}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium leading-none">Status</p>
          <Badge className={getStatusColor(displayStatus as OvertimeStatus)}>
            {isPendingVpApproval ? 'Pending VP Approval' : request.status}
          </Badge>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={() => window.history.back()}>
          Go Back
        </Button>
        {(request.status === 'pending' || request.status === 'pending_vp_approval') && (
          <div className="space-x-2">
            <Button asChild variant="default" className="bg-green-600 hover:bg-green-700">
              <Link to={`/approve/${request.id}`}>Approve</Link>
            </Button>
            <Button asChild variant="destructive">
              <Link to={`/reject/${request.id}`}>Reject</Link>
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}

export default RequestDetail;
