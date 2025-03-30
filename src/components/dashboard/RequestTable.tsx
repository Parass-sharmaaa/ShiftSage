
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
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MoreHorizontalIcon, EyeIcon, CheckIcon, XIcon, AlertCircle } from "lucide-react"
import { Link } from "react-router-dom"

interface RequestTableProps {
  requests: OvertimeRequest[]
  title: string
  showActions?: boolean
}

export function RequestTable({ requests, title, showActions = false }: RequestTableProps) {
  if (requests.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="default" className="bg-muted/50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No overtime requests found.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full overflow-hidden border">
      <CardHeader className="bg-muted/30 pb-3">
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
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
                <tr key={request.id} className="hover:bg-muted/50 transition-colors">
                  <td className="data-table-cell font-medium">{request.employeeName}</td>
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
                        <DropdownMenuContent align="end" className="z-50 bg-card">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild className="cursor-pointer">
                            <Link to={`/request/${request.id}`} className="flex items-center">
                              <EyeIcon className="mr-2 h-4 w-4" />
                              <span>View Details</span>
                            </Link>
                          </DropdownMenuItem>
                          {request.status === 'pending' && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild className="cursor-pointer">
                                <Link to={`/approve/${request.id}`} className="flex items-center">
                                  <CheckIcon className="mr-2 h-4 w-4" />
                                  <span>Approve</span>
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild className="cursor-pointer">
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

export default RequestTable
