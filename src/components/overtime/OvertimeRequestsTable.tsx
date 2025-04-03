
import { Link } from "react-router-dom"
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { formatDate } from "@/lib/utils"
import { OvertimeRequest } from "@/types"

interface OvertimeRequestsTableProps {
  filteredRequests: OvertimeRequest[]
  selectedRequests: string[]
  toggleSelectRequest: (requestId: string) => void
  toggleSelectAll: () => void
}

export function OvertimeRequestsTable({
  filteredRequests,
  selectedRequests,
  toggleSelectRequest,
  toggleSelectAll
}: OvertimeRequestsTableProps) {
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-600 hover:bg-green-700">approved</Badge>;
      case "rejected":
        return <Badge className="bg-red-500 hover:bg-red-600">rejected</Badge>;
      case "pending":
        return <Badge variant="outline" className="text-orange-600 border-orange-600">pending</Badge>;
      case "pending_vp_approval":
        return <Badge variant="outline" className="text-purple-600 border-purple-600">pending VP</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[50px]">
              <Checkbox 
                checked={selectedRequests.length === filteredRequests.length && filteredRequests.length > 0}
                onCheckedChange={toggleSelectAll}
              />
            </TableHead>
            <TableHead>Request ID</TableHead>
            <TableHead>Employee</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Hours</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredRequests.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="text-center py-4 text-muted-foreground">
                No overtime requests found
              </TableCell>
            </TableRow>
          ) : (
            filteredRequests.map(request => (
              <TableRow key={request.id} className="hover:bg-muted/50">
                <TableCell>
                  <Checkbox 
                    checked={selectedRequests.includes(request.id)}
                    onCheckedChange={() => toggleSelectRequest(request.id)}
                  />
                </TableCell>
                <TableCell className="font-medium">{request.id.substring(0, 7)}</TableCell>
                <TableCell>{request.employeeName}</TableCell>
                <TableCell>{request.department}</TableCell>
                <TableCell>{formatDate(request.date)}</TableCell>
                <TableCell>{request.hours}</TableCell>
                <TableCell>{request.justification?.substring(0, 30) || "-"}</TableCell>
                <TableCell>{getStatusBadge(request.status)}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-card">
                      <DropdownMenuItem asChild>
                        <Link to={`/request/${request.id}`}>View details</Link>
                      </DropdownMenuItem>
                      {request.status === 'pending' && (
                        <>
                          <DropdownMenuItem asChild>
                            <Link to={`/approve/${request.id}`}>Approve</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to={`/reject/${request.id}`}>Reject</Link>
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
