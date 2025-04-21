import { memo } from "react"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Eye, Check, X } from "lucide-react"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { OvertimeRequest, UserRole, User } from "@/types"
import { Link } from "react-router-dom"

export interface OvertimeRequestsTableProps {
  filteredRequests: OvertimeRequest[]
  selectedRequests: string[]
  toggleSelectRequest: (requestId: string) => void
  toggleSelectAll: () => void
  userRole?: UserRole
  employees?: User[]
  hideSubmittedByColumn?: boolean
}

interface RequestRowProps {
  request: OvertimeRequest
  isSelected: boolean
  toggleSelectRequest: (id: string) => void
  userRole?: UserRole
  employees?: User[]
  hideSubmittedByColumn?: boolean
}

const RequestRow = memo(({ 
  request, 
  isSelected, 
  toggleSelectRequest, 
  userRole,
  employees,
  hideSubmittedByColumn
}: RequestRowProps) => {
  const showActions = userRole !== 'hr';

  // Helper: Is the current user the creator of this request?
  const isRequestCreator = request.submittedById === request.employee_id;
  // Helper: Is this a threshold-exceeding request?
  const exceedsThreshold = request.vp_approval_required === true || request.status === 'pending_vp_approval';
  // Helper: Infer creator's role from employees list
  const creator = (employees ?? []).find(emp => emp.id === request.submittedById);
  const creatorRole = creator?.role;
  const isDeptHeadRequest = (employees ?? []).some(emp => emp.id === request.submittedById && emp.role === 'department_head');
  const isPlantManagerRequest = (employees ?? []).some(emp => emp.id === request.submittedById && emp.role === 'plant_manager');

  return (
    <TableRow key={request.id}>
      <TableCell>
        <Checkbox 
          checked={isSelected} 
          onCheckedChange={() => toggleSelectRequest(request.id)}
          aria-label={`Select request ${request.id}`}
        />
      </TableCell>
      <TableCell>{request.employee_name}</TableCell>
      <TableCell>{request.department}</TableCell>
      <TableCell>{request.date}</TableCell>
      <TableCell>{request.hours}</TableCell>
      <TableCell className="max-w-[200px] truncate">{request.justification}</TableCell>
      <TableCell>
        <Badge 
          variant={
            request.status === "approved" ? "default" : 
            request.status === "rejected" ? "destructive" : 
            "outline"
          }
          className={request.status === "approved" ? "bg-green-500 hover:bg-green-600" : ""}
        >
          {request.status.charAt(0).toUpperCase() + request.status.slice(1).replace(/_/g, ' ')}
        </Badge>
      </TableCell>
      {hideSubmittedByColumn ? null : (
        <TableCell>{request.created_by_name || '-'}</TableCell>
      )}
      <TableCell className="text-right">
        {showActions ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-card">
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to={`/request/${request.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </Link>
              </DropdownMenuItem>

              {/* Plant Manager: Approve/reject only if request creator is a department head */}
              {userRole === 'plant_manager' &&
                request.status === 'pending' &&
                request.created_by_role?.toLowerCase() === 'department_head' && (
                  <>
                    <DropdownMenuItem asChild className="cursor-pointer text-green-600">
                      <Link to={`/approve/${request.id}`}>
                        <Check className="mr-2 h-4 w-4" />
                        Approve
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer text-red-600">
                      <Link to={`/reject/${request.id}`}>
                        <X className="mr-2 h-4 w-4" />
                        Reject
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}

              {/* Super Admin: Approve all plant manager requests and all threshold-exceeding requests */}
              {userRole === 'super_admin' &&
                (isPlantManagerRequest || exceedsThreshold) &&
                (request.status === 'pending' || request.status === 'pending_vp_approval') && (
                  <>
                    <DropdownMenuItem asChild className="cursor-pointer text-green-600">
                      <Link to={`/approve/${request.id}`}>
                        <Check className="mr-2 h-4 w-4" />
                        Approve
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer text-red-600">
                      <Link to={`/reject/${request.id}`}>
                        <X className="mr-2 h-4 w-4" />
                        Reject
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}

              {/* Other roles: unchanged logic */}
              {userRole !== 'super_admin' && userRole !== 'plant_manager' && userRole !== 'department_head' && request.status === 'pending' && (
                <>
                  <DropdownMenuItem asChild className="cursor-pointer text-green-600">
                    <Link to={`/approve/${request.id}`}>
                      <Check className="mr-2 h-4 w-4" />
                      Approve
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer text-red-600">
                    <Link to={`/reject/${request.id}`}>
                      <X className="mr-2 h-4 w-4" />
                      Reject
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <span>-</span>
        )}
      </TableCell>
    </TableRow>
  );
});

RequestRow.displayName = 'RequestRow';

export const OvertimeRequestsTable = memo(function OvertimeRequestsTable({ 
  filteredRequests, 
  selectedRequests, 
  toggleSelectRequest, 
  toggleSelectAll, 
  userRole,
  employees,
  hideSubmittedByColumn
}: OvertimeRequestsTableProps) {
  const isAllSelected = filteredRequests.length > 0 && 
    selectedRequests.length === filteredRequests.length

  const showActionsColumn = userRole !== 'hr';
  const colSpan = showActionsColumn ? 8 : 7;
  
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox 
                checked={isAllSelected} 
                onCheckedChange={toggleSelectAll}
                aria-label="Select all"
              />
            </TableHead>
            <TableHead>Employee</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Hours</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Status</TableHead>
            {hideSubmittedByColumn ? null : <TableHead className="whitespace-nowrap">Submitted By</TableHead>}
            {showActionsColumn && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredRequests.length === 0 ? (
            <TableRow>
              <TableCell colSpan={colSpan} className="h-24 text-center">
                No overtime requests found.
              </TableCell>
            </TableRow>
          ) : (
            filteredRequests.map(request => (
              <RequestRow
                key={request.id}
                request={request}
                isSelected={selectedRequests.includes(request.id)}
                toggleSelectRequest={toggleSelectRequest}
                userRole={userRole}
                employees={employees}
                hideSubmittedByColumn={hideSubmittedByColumn}
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
});

export default OvertimeRequestsTable;
