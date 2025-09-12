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
import { UserRole, User } from "@/types"
import { OvertimeStatus, UserRole as UserRoleEnum } from "@/types/enums"
import { ExtendedOvertimeRequest } from "@/types/supabase-types"
import { Link } from "react-router-dom"

// Utility function to format status string
const formatStatus = (status: string): string => {
  return status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ');
};

export interface OvertimeRequestsTableProps {
  filteredRequests: ExtendedOvertimeRequest[]
  selectedRequests: string[]
  toggleSelectRequest: (requestId: string) => void
  toggleSelectAll: () => void
  userRole?: UserRole
  employees?: User[]
  hideSubmittedByColumn?: boolean
}

interface RequestRowProps {
  request: ExtendedOvertimeRequest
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
  const showActions = userRole !== UserRoleEnum.HR;

  // Helper: Is this a threshold-exceeding request?
  const exceedsThreshold = request.vp_approval_required === true || request.status === OvertimeStatus.PENDING_VP_APPROVAL;
  // Helper: Infer creator's role from employees list
  (employees ?? []).find(emp => emp.id === request.submittedById);
  const isPlantManagerRequest = (employees ?? []).some(emp => emp.id === request.submittedById && emp.role === UserRoleEnum.PLANT_MANAGER);

  return (
    <TableRow key={request.id}>
      <TableCell className="text-center">
        <div className="flex justify-center">
          <Checkbox 
            checked={isSelected} 
            onCheckedChange={() => toggleSelectRequest(request.id)}
            aria-label={`Select request ${request.id}`}
          />
        </div>
      </TableCell>
      <TableCell className="text-center">{request.employee_name}</TableCell>
      <TableCell className="text-center">{request.department}</TableCell>
      <TableCell className="text-center">{request.date}</TableCell>
      <TableCell className="text-center">{request.hours}</TableCell>
      <TableCell className="text-center">
        {request.shift_assignment_id ? (
          <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">Assigned</span>
        ) : request.shift_id ? (
          <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">Selected</span>
        ) : (
          <span className="text-xs text-gray-500">None</span>
        )}
      </TableCell>
      <TableCell className="max-w-[200px] truncate text-center">{request.justification_text || request.justification}</TableCell>
      <TableCell className="text-center">
        <div className="flex justify-center">
          <Badge 
            variant={
              request.status === OvertimeStatus.APPROVED ? "default" : 
              request.status === OvertimeStatus.REJECTED ? "destructive" : 
              "outline"
            }
            className={request.status === OvertimeStatus.APPROVED ? "bg-green-500 hover:bg-green-600" : ""}
          >
            {formatStatus(request.status)}
          </Badge>
        </div>
      </TableCell>
      {hideSubmittedByColumn ? null : (
        <TableCell className="text-center">{request.created_by_name || '-'}</TableCell>
      )}
      <TableCell className="text-center">
        {showActions ? (
          <div className="flex justify-center">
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
                {userRole === UserRoleEnum.PLANT_MANAGER &&
                  request.status === OvertimeStatus.PENDING &&
                  request.created_by_role?.toLowerCase() === UserRoleEnum.DEPARTMENT_HEAD && (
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
                {userRole === UserRoleEnum.SUPER_ADMIN &&
                  (isPlantManagerRequest || exceedsThreshold) &&
                  (request.status === OvertimeStatus.PENDING || request.status === OvertimeStatus.PENDING_VP_APPROVAL) && (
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
                {userRole !== UserRoleEnum.SUPER_ADMIN && userRole !== UserRoleEnum.PLANT_MANAGER && userRole !== UserRoleEnum.DEPARTMENT_HEAD && request.status === OvertimeStatus.PENDING && (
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
          </div>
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

  const showActionsColumn = userRole !== UserRoleEnum.HR;
  const colSpan = 8 + (hideSubmittedByColumn ? 0 : 1) + (showActionsColumn ? 1 : 0);
  
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12 text-center">
              <div className="flex justify-center">
                <Checkbox 
                  checked={isAllSelected} 
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all"
                />
              </div>
            </TableHead>
            <TableHead className="text-center">Employee</TableHead>
            <TableHead className="text-center">Department</TableHead>
            <TableHead className="text-center">Date</TableHead>
            <TableHead className="text-center">Hours</TableHead>
            <TableHead className="text-center">Shift</TableHead>
            <TableHead className="text-center">Reason</TableHead>
            <TableHead className="text-center">Status</TableHead>
            {hideSubmittedByColumn ? null : <TableHead className="whitespace-nowrap text-center">Submitted By</TableHead>}
            {showActionsColumn && <TableHead className="text-center">Actions</TableHead>}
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
