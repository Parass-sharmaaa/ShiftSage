import { useState } from "react"
import { OvertimeRequest } from "@/types"
import { formatDate, formatHours } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckIcon, XIcon, AlertCircle, PlusIcon, ShieldAlert, UserPlusIcon, EyeIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/contexts/auth"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { toast } from "sonner"
import { RequestDetailsModal } from "./RequestDetailsModal"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface RequestTableProps {
  requests: OvertimeRequest[]
  title?: string
  showActions?: boolean
  isLoading?: boolean
  hideTitle?: boolean
  hideSubmittedByColumn?: boolean
  onActionComplete?: () => void
}

export function RequestTable({ 
  requests, 
  title = "Overtime Requests",
  showActions = false, 
  isLoading = false,
  hideTitle = false,
  hideSubmittedByColumn,
  onActionComplete
}: RequestTableProps) {
  const { user } = useAuth();
  const { approveOvertimeRequest, rejectOvertimeRequest } = useOvertime();
  const isSuperAdmin = user?.role === 'super_admin';
  const [selectedRequest, setSelectedRequest] = useState<OvertimeRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const handleRowClick = (request: OvertimeRequest) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  };

  const handleApprove = async (id: string) => {
    try {
      setActionLoading(true);
      // Use a default comment if none provided
      const success = await approveOvertimeRequest(id, "Approved");
      
      if (success) {
        toast.success('Request approved successfully');
        // Notify parent component to refresh data
        if (onActionComplete) {
          onActionComplete();
        }
      }
    } catch (error) {
      toast.error('Failed to approve request');
      console.error(error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id: string) => {
    try {
      setActionLoading(true);
      // Use a default comment if none provided
      const success = await rejectOvertimeRequest(id, "Rejected");
      
      if (success) {
        toast.success('Request rejected successfully');
        // Notify parent component to refresh data
        if (onActionComplete) {
          onActionComplete();
        }
      }
    } catch (error) {
      toast.error('Failed to reject request');
      console.error(error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRequest(null);
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          {!hideTitle && <CardTitle>{title}</CardTitle>}
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    );
  }

  if (requests.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          {!hideTitle && <CardTitle>{title}</CardTitle>}
        </CardHeader>
        <CardContent className="pt-4 px-6">
          <Alert variant="default" className="bg-muted/50 border-primary/10">
            <AlertCircle className="h-4 w-4 text-primary" />
            <AlertTitle>No requests found</AlertTitle>
            <AlertDescription className="mt-2 text-sm">
              {isSuperAdmin ? 
                "No overtime requests in the system yet. Start by adding employees and then creating requests." : 
                "There are no overtime requests to display."
              }
              {title && title.includes("My") && (
                <div className="mt-4">
                  <Button asChild size="sm" variant="outline">
                    <Link to="/submit-request" className="flex items-center">
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Submit New Request
                    </Link>
                  </Button>
                </div>
              )}
              {isSuperAdmin && (
                <div className="mt-4 space-x-3">
                  <Button asChild size="sm" variant="outline">
                    <Link to="/employee-management" className="flex items-center">
                      <UserPlusIcon className="h-4 w-4 mr-2" />
                      Add Employees
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link to="/submit-request" className="flex items-center">
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Create Request
                    </Link>
                  </Button>
                </div>
              )}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="w-full overflow-hidden border">
        <CardHeader className="bg-muted/30 pb-3">
          {!hideTitle && <CardTitle className="text-xl">{title}</CardTitle>}
        </CardHeader>
        <CardContent className="p-0">
          <div className="relative w-full overflow-auto">
            <table className="w-full border-collapse">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-3 text-sm font-medium text-muted-foreground">Employee</th>
                  <th className="p-3 text-sm font-medium text-muted-foreground">Department</th>
                  <th className="p-3 text-sm font-medium text-muted-foreground">Date</th>
                  <th className="p-3 text-sm font-medium text-muted-foreground">Hours</th>
                  {(!hideSubmittedByColumn && (user?.role === 'plant_manager' || user?.role === 'super_admin')) && (
                    <th className="p-3 text-sm font-medium text-muted-foreground whitespace-nowrap">Submitted By</th>
                  )}
                  <th className="p-3 text-sm font-medium text-muted-foreground">Status</th>
                  {isSuperAdmin && <th className="p-3 text-sm font-medium text-muted-foreground">Requires VP</th>}
                  {showActions && <th className="p-3 text-sm font-medium text-muted-foreground text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr 
                    key={request.id} 
                    className={`hover:bg-muted/50 transition-colors border-t border-border ${(request.vpApprovalRequired || request.status === 'pending_vp_approval') ? 'bg-amber-50' : ''} cursor-pointer`}
                    onClick={() => handleRowClick(request)}
                  >
                    <td className="p-3 text-sm font-medium">{request.employeeName || request.employee_name || `Employee ${request.employeeId?.substring(0, 4) || 'Unknown'}`}</td>
                    <td className="p-3 text-sm">{request.department}</td>
                    <td className="p-3 text-sm">{formatDate(request.date)}</td>
                    <td className="p-3 text-sm">{formatHours(request.hours)}</td>
                    {(!hideSubmittedByColumn && (user?.role === 'plant_manager' || user?.role === 'super_admin')) && (
                      <td className="p-3 text-sm">
                        {request.created_by_name || '-'}
                      </td>
                    )}
                    <td className="p-3 text-sm">
                      <StatusBadge status={request.status} />
                    </td>
                    {isSuperAdmin && (
                      <td className="p-3 text-sm">
                        {(request.vpApprovalRequired || request.status === 'pending_vp_approval') && 
                          <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-300">
                            <ShieldAlert className="h-3 w-3 mr-1" />
                            <span>Required</span>
                          </Badge>
                        }
                      </td>
                    )}
                    {showActions && (
                      <td className="p-3 text-sm text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          {(request.status === 'pending' || request.status === 'pending_vp_approval') && (
                            <>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button 
                                      variant="destructive" 
                                      size="icon" 
                                      className="h-8 w-8 rounded-full"
                                      onClick={() => handleReject(request.id)}
                                      disabled={actionLoading}
                                    >
                                      <XIcon className="h-4 w-4" />
                                      <span className="sr-only">Reject</span>
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Reject request</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                              
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button 
                                      variant="default" 
                                      size="icon" 
                                      className="h-8 w-8 rounded-full bg-green-600 hover:bg-green-700"
                                      onClick={() => handleApprove(request.id)}
                                      disabled={actionLoading}
                                    >
                                      <CheckIcon className="h-4 w-4" />
                                      <span className="sr-only">Approve</span>
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Approve request</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </>
                          )}
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  size="icon" 
                                  className="h-8 w-8 rounded-full"
                                  onClick={() => handleRowClick(request)}
                                >
                                  <EyeIcon className="h-4 w-4" />
                                  <span className="sr-only">View Details</span>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>View details</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <RequestDetailsModal
        request={selectedRequest}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </>
  );
}

function StatusBadge({ status }: { status: OvertimeRequest['status'] }) {
  switch (status.toLowerCase()) {
    case 'approved':
      return <Badge className="bg-green-100 text-green-800 border-green-300">Approved</Badge>;
    case 'rejected':
      return <Badge className="bg-red-100 text-red-800 border-red-300">Rejected</Badge>;
    case 'pending':
      return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">Pending</Badge>;
    case 'pending_vp_approval':
      return <Badge className="bg-purple-100 text-purple-800 border-purple-300">Pending VP</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default RequestTable;
