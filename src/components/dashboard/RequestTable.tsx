import { useState } from "react"
import { OvertimeRequest } from "@/types"
import { formatDate, formatHours } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useAuth } from "@/contexts/auth"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { toast } from "sonner"
import { RequestDetailsModal } from "./RequestDetailsModal"
import { Table, TableBody, TableCell, TableRow, TableHead, TableHeader } from "@/components/ui/table"
import { CheckIcon, XIcon, ShieldAlert, EyeIcon } from "lucide-react"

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
          <div className="py-8 text-center text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  if (!requests || requests.length === 0) {
    return (
      <Card className="w-full">
        <CardContent>
          <div className="py-10 flex flex-col items-center justify-center">
            <span className="text-lg font-medium text-muted-foreground">No Pending Requests</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="w-full overflow-hidden border">
        <CardContent className="p-0">
          <div className="relative w-full overflow-auto">
            <Table className="w-full border-collapse">
              <TableHeader>
                <TableRow>
                  <TableHead className="p-3 text-sm font-medium text-muted-foreground">Employee</TableHead>
                  <TableHead className="p-3 text-sm font-medium text-muted-foreground">Department</TableHead>
                  <TableHead className="p-3 text-sm font-medium text-muted-foreground">Date</TableHead>
                  <TableHead className="p-3 text-sm font-medium text-muted-foreground">Hours</TableHead>
                  {(!hideSubmittedByColumn && (user?.role === 'plant_manager' || user?.role === 'super_admin')) && (
                    <TableHead className="p-3 text-sm font-medium text-muted-foreground whitespace-nowrap">Submitted By</TableHead>
                  )}
                  <TableHead className="p-3 text-sm font-medium text-muted-foreground">Status</TableHead>
                  {isSuperAdmin && <TableHead className="p-3 text-sm font-medium text-muted-foreground">Requires VP</TableHead>}
                  {showActions && <TableHead className="p-3 text-sm font-medium text-muted-foreground text-right">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((request) => (
                  <TableRow 
                    key={request.id} 
                    className={`hover:bg-muted/50 transition-colors border-t border-border ${(request.vpApprovalRequired || request.status === 'pending_vp_approval') ? 'bg-amber-50' : ''} cursor-pointer`}
                    onClick={() => handleRowClick(request)}
                  >
                    <TableCell className="p-3 text-sm font-medium">{request.employeeName || request.employee_name || `Employee ${request.employeeId?.substring(0, 4) || 'Unknown'}`}</TableCell>
                    <TableCell className="p-3 text-sm">{request.department}</TableCell>
                    <TableCell className="p-3 text-sm">{formatDate(request.date)}</TableCell>
                    <TableCell className="p-3 text-sm">{formatHours(request.hours)}</TableCell>
                    {(!hideSubmittedByColumn && (user?.role === 'plant_manager' || user?.role === 'super_admin')) && (
                      <TableCell className="p-3 text-sm">
                        {request.created_by_name || '-'}
                      </TableCell>
                    )}
                    <TableCell className="p-3 text-sm">
                      <StatusBadge status={request.status} />
                    </TableCell>
                    {isSuperAdmin && (
                      <TableCell className="p-3 text-sm">
                        {(request.vpApprovalRequired || request.status === 'pending_vp_approval') && 
                          <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-300">
                            <ShieldAlert className="h-3 w-3 mr-1" />
                            <span>Required</span>
                          </Badge>
                        }
                      </TableCell>
                    )}
                    {showActions && (
                      <TableCell className="p-3 text-sm text-right" onClick={(e) => e.stopPropagation()}>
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
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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

export default RequestTable;
