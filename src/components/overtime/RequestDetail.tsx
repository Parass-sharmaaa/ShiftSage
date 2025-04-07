import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Clock, FileText, User, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { OvertimeRequest } from "@/types";
import { getStatusColor } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ApprovalForm } from "./ApprovalForm";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface RequestDetailProps {
  request: OvertimeRequest | null;
}

export function RequestDetail({ request }: RequestDetailProps) {
  const [showApprovalForm, setShowApprovalForm] = useState(false);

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
            {request.employeeName || request.employee_name}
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
            {formatTime(request.startTime || request.start_time)} - {formatTime(request.endTime || request.end_time)}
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
          <Badge className={getStatusColor(request.status)}>
            {request.status}
          </Badge>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={() => window.history.back()}>
          Go Back
        </Button>
        {showApprovalForm ? (
          <ApprovalForm requestId={request.id} />
        ) : (
          <Button onClick={() => setShowApprovalForm(true)}>Approve / Reject</Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default RequestDetail;
