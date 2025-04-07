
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
import { OvertimeRequest } from "@/types"
import { Link } from "react-router-dom"

export interface OvertimeRequestsTableProps {
  filteredRequests: OvertimeRequest[]
  selectedRequests: string[]
  toggleSelectRequest: (requestId: string) => void
  toggleSelectAll: () => void
}

// Memoized row component to prevent unnecessary renders
const RequestRow = memo(({ 
  request, 
  isSelected, 
  toggleSelectRequest 
}: { 
  request: OvertimeRequest, 
  isSelected: boolean, 
  toggleSelectRequest: (id: string) => void 
}) => (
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
        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
      </Badge>
    </TableCell>
    <TableCell className="text-right">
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
          {request.status === "pending" && (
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
    </TableCell>
  </TableRow>
));

RequestRow.displayName = 'RequestRow';

export const OvertimeRequestsTable = memo(function OvertimeRequestsTable({ 
  filteredRequests, 
  selectedRequests, 
  toggleSelectRequest, 
  toggleSelectAll 
}: OvertimeRequestsTableProps) {
  const isAllSelected = filteredRequests.length > 0 && 
    selectedRequests.length === filteredRequests.length
  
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
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredRequests.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="h-24 text-center">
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
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
});

export default OvertimeRequestsTable;
