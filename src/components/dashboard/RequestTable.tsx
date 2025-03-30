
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
import { MoreHorizontalIcon, EyeIcon, CheckIcon, XIcon } from "lucide-react"
import { Link } from "react-router-dom"

interface RequestTableProps {
  requests: OvertimeRequest[]
  title: string
  showActions?: boolean
}

export function RequestTable({ requests, title, showActions = false }: RequestTableProps) {
  if (requests.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-muted-foreground">No overtime requests found.</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="font-semibold">{title}</h2>
      </div>
      <div className="relative w-full overflow-auto">
        <table className="data-table">
          <thead className="data-table-header">
            <tr>
              <th className="data-table-cell">Employee</th>
              <th className="data-table-cell">Department</th>
              <th className="data-table-cell">Date</th>
              <th className="data-table-cell">Hours</th>
              <th className="data-table-cell">Status</th>
              {showActions && <th className="data-table-cell text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id} className="hover:bg-muted/50">
                <td className="data-table-cell">{request.employeeName}</td>
                <td className="data-table-cell">{request.department}</td>
                <td className="data-table-cell">{formatDate(request.date)}</td>
                <td className="data-table-cell">{formatHours(request.hours)}</td>
                <td className="data-table-cell">
                  <Badge className={getStatusColor(request.status)}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </Badge>
                </td>
                {showActions && (
                  <td className="data-table-cell text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontalIcon className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link to={`/request/${request.id}`} className="flex items-center cursor-pointer">
                            <EyeIcon className="mr-2 h-4 w-4" />
                            <span>View Details</span>
                          </Link>
                        </DropdownMenuItem>
                        {request.status === 'pending' && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                              <Link to={`/approve/${request.id}`} className="flex items-center cursor-pointer">
                                <CheckIcon className="mr-2 h-4 w-4" />
                                <span>Approve</span>
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link to={`/reject/${request.id}`} className="flex items-center cursor-pointer">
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
    </div>
  )
}

export default RequestTable
