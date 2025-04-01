
import { useState } from "react"
import { 
  Check, 
  Filter, 
  MoreHorizontal, 
  PlusCircle, 
  SortAsc, 
  SortDesc,
  ChevronDown 
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Checkbox } from "@/components/ui/checkbox"
import DashboardTabs from "@/components/dashboard/DashboardTabs"

// Mock overtime requests data
const overtimeRequests = [
  {
    id: 'OT-001',
    employee: 'Alex Johnson',
    department: 'Assembly',
    date: '2025-03-29',
    hours: 4.5,
    reason: 'Production deadline',
    status: 'pending'
  },
  {
    id: 'OT-002',
    employee: 'Maria Garcia',
    department: 'Packaging',
    date: '2025-03-29',
    hours: 3,
    reason: 'Staff shortage',
    status: 'approved'
  },
  {
    id: 'OT-003',
    employee: 'David Kim',
    department: 'Logistics',
    date: '2025-03-28',
    hours: 2.5,
    reason: 'Urgent shipment',
    status: 'approved'
  },
  {
    id: 'OT-004',
    employee: 'Sarah Williams',
    department: 'Quality',
    date: '2025-03-28',
    hours: 3,
    reason: 'End of month inspection',
    status: 'rejected'
  },
  {
    id: 'OT-005',
    employee: 'Michael Chen',
    department: 'Production',
    date: '2025-03-27',
    hours: 2,
    reason: 'Equipment maintenance',
    status: 'approved'
  },
  {
    id: 'OT-006',
    employee: 'Jessica Lee',
    department: 'Research',
    date: '2025-03-27',
    hours: 4,
    reason: 'Critical experiment',
    status: 'pending'
  }
]

const tabs = [
  { id: "all", label: "All Requests" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" }
]

const EmployeeManagement = () => {
  const [activeTab, setActiveTab] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedRequests, setSelectedRequests] = useState<string[]>([])
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null)
  const [sortField, setSortField] = useState<string | null>(null)

  // Filter requests based on active tab and search term
  const filteredRequests = overtimeRequests
    .filter(request => {
      // Filter by tab
      if (activeTab !== "all" && request.status !== activeTab) return false
      
      // Filter by search term
      if (searchTerm.trim() !== "") {
        const term = searchTerm.toLowerCase()
        return (
          request.employee.toLowerCase().includes(term) ||
          request.department.toLowerCase().includes(term) ||
          request.reason.toLowerCase().includes(term) ||
          request.id.toLowerCase().includes(term)
        )
      }
      
      return true
    })
    .sort((a, b) => {
      if (!sortField || !sortDirection) return 0
      
      if (sortField === "employee") {
        return sortDirection === "asc" 
          ? a.employee.localeCompare(b.employee)
          : b.employee.localeCompare(a.employee)
      }
      
      if (sortField === "date") {
        return sortDirection === "asc" 
          ? new Date(a.date).getTime() - new Date(b.date).getTime()
          : new Date(b.date).getTime() - new Date(a.date).getTime()
      }
      
      if (sortField === "hours") {
        return sortDirection === "asc" 
          ? a.hours - b.hours
          : b.hours - a.hours
      }
      
      return 0
    })

  const toggleSort = (field: string) => {
    if (sortField === field) {
      if (sortDirection === "asc") {
        setSortDirection("desc")
      } else if (sortDirection === "desc") {
        setSortDirection(null)
        setSortField(null)
      } else {
        setSortDirection("asc")
        setSortField(field)
      }
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const toggleSelectRequest = (requestId: string) => {
    if (selectedRequests.includes(requestId)) {
      setSelectedRequests(selectedRequests.filter(id => id !== requestId))
    } else {
      setSelectedRequests([...selectedRequests, requestId])
    }
  }

  const toggleSelectAll = () => {
    if (selectedRequests.length === filteredRequests.length) {
      setSelectedRequests([])
    } else {
      setSelectedRequests(filteredRequests.map(r => r.id))
    }
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'approved':
        return <Badge className="bg-green-600 hover:bg-green-700">Approved</Badge>
      case 'rejected':
        return <Badge className="bg-red-500 hover:bg-red-600">Rejected</Badge>
      case 'pending':
      default:
        return <Badge variant="outline" className="text-orange-600 border-orange-600">Pending</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overtime Management</h1>
          <p className="text-muted-foreground">
            View and manage all overtime requests across departments
          </p>
        </div>
        
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Request
        </Button>
      </div>
      
      <DashboardTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
      />
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>All Overtime Requests</CardTitle>
          <CardDescription>
            View and manage all overtime requests across departments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <div className="relative w-full max-w-sm">
              <Input
                placeholder="Filter employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-3 pr-10"
              />
              <Filter className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto">
                  Columns <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Checkbox id="show-id" checked className="mr-2" />
                  <label htmlFor="show-id">Request ID</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-employee" checked className="mr-2" />
                  <label htmlFor="show-employee">Employee</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-department" checked className="mr-2" />
                  <label htmlFor="show-department">Department</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-date" checked className="mr-2" />
                  <label htmlFor="show-date">Date</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-hours" checked className="mr-2" />
                  <label htmlFor="show-hours">Hours</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-reason" checked className="mr-2" />
                  <label htmlFor="show-reason">Reason</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-status" checked className="mr-2" />
                  <label htmlFor="show-status">Status</label>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div className="border rounded-md">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  <th className="p-3 text-left">
                    <Checkbox 
                      checked={selectedRequests.length === filteredRequests.length && filteredRequests.length > 0}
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
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-4 text-center text-muted-foreground">
                      No overtime requests found
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((request) => (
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
        </CardContent>
      </Card>
    </div>
  )
}

export default EmployeeManagement
