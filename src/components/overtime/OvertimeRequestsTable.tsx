
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { getStatusBadge } from "@/utils/statusUtils";
import { Check, MoreHorizontal, SortAsc, SortDesc } from "lucide-react";

interface OvertimeRequest {
  id: string;
  employee: string;
  department: string;
  date: string;
  hours: number;
  reason: string;
  status: string;
}

interface OvertimeRequestsTableProps {
  requests: OvertimeRequest[];
  selectedRequests: string[];
  toggleSelectRequest: (requestId: string) => void;
  toggleSelectAll: () => void;
  sortField: string | null;
  sortDirection: "asc" | "desc" | null;
  toggleSort: (field: string) => void;
}

export function OvertimeRequestsTable({
  requests,
  selectedRequests,
  toggleSelectRequest,
  toggleSelectAll,
  sortField,
  sortDirection,
  toggleSort
}: OvertimeRequestsTableProps) {
  return (
    <div className="border rounded-md">
      <table className="w-full">
        <thead>
          <tr className="bg-muted/50">
            <th className="p-3 text-left">
              <Checkbox 
                checked={selectedRequests.length === requests.length && requests.length > 0}
                onCheckedChange={toggleSelectAll}
              />
            </th>
            <th className="p-3 text-left font-medium text-sm text-muted-foreground">
              Request ID
            </th>
            <th 
              className="p-3 text-left font-medium text-sm text-muted-foreground cursor-pointer"
              onClick={() => toggleSort("employee")}
            >
              <div className="flex items-center">
                Employee
                {sortField === "employee" && (
                  sortDirection === "asc" ? 
                    <SortAsc className="ml-1 h-4 w-4" /> : 
                    <SortDesc className="ml-1 h-4 w-4" />
                )}
              </div>
            </th>
            <th className="p-3 text-left font-medium text-sm text-muted-foreground">
              Department
            </th>
            <th 
              className="p-3 text-left font-medium text-sm text-muted-foreground cursor-pointer"
              onClick={() => toggleSort("date")}
            >
              <div className="flex items-center">
                Date
                {sortField === "date" && (
                  sortDirection === "asc" ? 
                    <SortAsc className="ml-1 h-4 w-4" /> : 
                    <SortDesc className="ml-1 h-4 w-4" />
                )}
              </div>
            </th>
            <th 
              className="p-3 text-left font-medium text-sm text-muted-foreground cursor-pointer"
              onClick={() => toggleSort("hours")}
            >
              <div className="flex items-center">
                Hours
                {sortField === "hours" && (
                  sortDirection === "asc" ? 
                    <SortAsc className="ml-1 h-4 w-4" /> : 
                    <SortDesc className="ml-1 h-4 w-4" />
                )}
              </div>
            </th>
            <th className="p-3 text-left font-medium text-sm text-muted-foreground">
              Reason
            </th>
            <th className="p-3 text-left font-medium text-sm text-muted-foreground">
              Status
            </th>
            <th className="p-3 text-left font-medium text-sm text-muted-foreground">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {requests.length === 0 ? (
            <tr>
              <td colSpan={9} className="p-4 text-center text-muted-foreground">
                No overtime requests found
              </td>
            </tr>
          ) : (
            requests.map((request) => (
              <tr key={request.id} className="border-t hover:bg-muted/50">
                <td className="p-3">
                  <Checkbox 
                    checked={selectedRequests.includes(request.id)}
                    onCheckedChange={() => toggleSelectRequest(request.id)}
                  />
                </td>
                <td className="p-3 font-medium">{request.id}</td>
                <td className="p-3">{request.employee}</td>
                <td className="p-3">{request.department}</td>
                <td className="p-3">{new Date(request.date).toLocaleDateString()}</td>
                <td className="p-3">{request.hours}</td>
                <td className="p-3">{request.reason}</td>
                <td className="p-3">
                  {getStatusBadge(request.status)}
                </td>
                <td className="p-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View details</DropdownMenuItem>
                      {request.status === 'pending' && (
                        <>
                          <DropdownMenuItem className="text-green-600">
                            <Check className="mr-2 h-4 w-4" /> Approve
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            Reject
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
