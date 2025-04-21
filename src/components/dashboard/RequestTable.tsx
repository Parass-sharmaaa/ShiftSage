import { OvertimeRequest } from "@/types"
import { formatDate, formatHours, getStatusColor } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { MoreHorizontalIcon, EyeIcon, CheckIcon, XIcon, AlertCircle, PlusIcon, ShieldAlert, UserPlusIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/contexts/auth"

interface RequestTableProps {
  requests: OvertimeRequest[]
  title?: string
  showActions?: boolean
  isLoading?: boolean
  hideTitle?: boolean
  hideSubmittedByColumn?: boolean
}

export function RequestTable({ 
  requests, 
  title = "Overtime Requests",
  showActions = false, 
  isLoading = false,
  hideTitle = false,
  hideSubmittedByColumn
}: RequestTableProps) {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';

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
                <tr key={request.id} className={`hover:bg-muted/50 transition-colors border-t border-border ${(request.vpApprovalRequired || request.status === 'pending_vp_approval') ? 'bg-amber-50' : ''}`}>
                  <td className="p-3 text-sm font-medium">{request.employeeName}</td>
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
                    <td className="p-3 text-sm text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontalIcon className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="z-50 bg-card">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild className="cursor-pointer">
                            <Link to={`/request/${request.id}`} className="flex items-center">
                              <EyeIcon className="mr-2 h-4 w-4" />
                              <span>View Details</span>
                            </Link>
                          </DropdownMenuItem>
                          {(request.status === 'pending' || request.status === 'pending_vp_approval') && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild className="cursor-pointer text-green-600">
                                <Link to={`/approve/${request.id}`} className="flex items-center">
                                  <CheckIcon className="mr-2 h-4 w-4" />
                                  <span>Approve</span>
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild className="cursor-pointer text-red-600">
                                <Link to={`/reject/${request.id}`} className="flex items-center">
                                  <XIcon className="mr-2 h-4 w-4" />
                                  <span>Reject</span>
                                </Link>
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

const StatusBadge = ({ status }: { status: OvertimeRequest['status'] }) => {
  switch (status) {
    case 'approved':
      return <Badge className="bg-green-600 hover:bg-green-700">Approved</Badge>
    case 'rejected':
      return <Badge className="bg-red-500 hover:bg-red-600">Rejected</Badge>
    case 'pending':
      return <Badge variant="outline" className="text-orange-600 border-orange-600">Pending</Badge>
    case 'pending_vp_approval':
      return <Badge variant="outline" className="text-purple-700 border-purple-700 bg-purple-50">Pending VP</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default RequestTable
