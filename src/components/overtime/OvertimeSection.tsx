
import { useState, useEffect, useMemo, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { OvertimeRequest, OvertimeStatus } from "@/types"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ArrowDownIcon, ArrowUpIcon, CheckCircleIcon, XCircleIcon, ClockIcon } from "lucide-react"
import { OvertimeRequestsTable } from "./OvertimeRequestsTable"

interface OvertimeSectionProps {
  // you can add props here if needed
}

// This is just a mock implementation - the actual data would come from your API
const getMockRequests = () => {
  return [
    {
      id: "1",
      employeeId: "emp1",
      employeeName: "John Doe",
      department: "Engineering",
      date: "2023-06-15",
      hours: 2.5,
      justification: "Urgent deployment",
      status: "approved" as OvertimeStatus,
      submittedAt: "2023-06-14T10:00:00Z"
    },
    {
      id: "2",
      employeeId: "emp2",
      employeeName: "Jane Smith",
      department: "Customer Support",
      date: "2023-06-14",
      hours: 1.5,
      justification: "High ticket volume",
      status: "pending" as OvertimeStatus,
      submittedAt: "2023-06-13T15:30:00Z"
    },
    {
      id: "3",
      employeeId: "emp3",
      employeeName: "Bob Johnson",
      department: "Engineering",
      date: "2023-06-13",
      hours: 3,
      justification: "Server maintenance",
      status: "rejected" as OvertimeStatus,
      submittedAt: "2023-06-12T09:15:00Z"
    }
  ] as OvertimeRequest[]
}

export function OvertimeSection({}: OvertimeSectionProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [departmentFilter, setDepartmentFilter] = useState<string>("all")
  const [selectedRequests, setSelectedRequests] = useState<string[]>([])
  const [sortField, setSortField] = useState<string>("date")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [requests, setRequests] = useState<OvertimeRequest[]>([])
  
  useEffect(() => {
    // Fetch requests - use an AbortController for cleanup
    const controller = new AbortController();
    const fetchRequests = async () => {
      try {
        // In a real app, you'd use the signal with your fetch
        // const response = await fetch('/api/requests', { signal: controller.signal });
        const fetchedRequests = getMockRequests();
        setRequests(fetchedRequests);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          console.error('Failed to fetch requests', err);
        }
      }
    };
    
    fetchRequests();
    
    return () => {
      controller.abort();
    };
  }, []);
  
  // Memoize filtered and sorted results
  const filteredRequests = useMemo(() => {
    return requests.filter(request => {
      const matchesSearch = request.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            request.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            request.justification.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesStatus = statusFilter === "all" || request.status === statusFilter
      const matchesDepartment = departmentFilter === "all" || request.department === departmentFilter
      
      return matchesSearch && matchesStatus && matchesDepartment
    }).sort((a, b) => {
      if (sortField === "employee") {
        return sortDirection === "asc" 
          ? a.employeeName.localeCompare(b.employeeName)
          : b.employeeName.localeCompare(a.employeeName)
      }
      if (sortField === "department") {
        return sortDirection === "asc" 
          ? a.department.localeCompare(b.department)
          : b.department.localeCompare(a.department)
      }
      // Default sort by date
      return sortDirection === "asc" 
        ? new Date(a.date).getTime() - new Date(b.date).getTime()
        : new Date(b.date).getTime() - new Date(a.date).getTime()
    });
  }, [requests, searchQuery, statusFilter, departmentFilter, sortField, sortDirection]);
  
  // Memoize unique departments
  const departments = useMemo(() => {
    return Array.from(new Set(requests.map(req => req.department)));
  }, [requests]);
  
  // Event handlers using useCallback
  const toggleSelectRequest = useCallback((requestId: string) => {
    setSelectedRequests(prev => 
      prev.includes(requestId) 
        ? prev.filter(id => id !== requestId)
        : [...prev, requestId]
    )
  }, []);
  
  const toggleSelectAll = useCallback(() => {
    if (selectedRequests.length === filteredRequests.length) {
      setSelectedRequests([])
    } else {
      setSelectedRequests(filteredRequests.map(req => req.id))
    }
  }, [selectedRequests.length, filteredRequests]);
  
  const toggleSort = useCallback((field: string) => {
    setSortField(prevField => {
      if (prevField === field) {
        setSortDirection(prev => prev === "asc" ? "desc" : "asc");
        return field;
      } else {
        setSortDirection("asc");
        return field;
      }
    });
  }, []);
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Overtime Requests</CardTitle>
        <CardDescription>
          View and manage overtime requests across all departments
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="grid w-full sm:max-w-sm items-center gap-1.5">
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search by name, department, or reason"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="grid w-full sm:max-w-sm items-center gap-1.5">
              <Label htmlFor="status">Status</Label>
              <Select 
                value={statusFilter} 
                onValueChange={setStatusFilter}
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid w-full sm:max-w-sm items-center gap-1.5">
              <Label htmlFor="department">Department</Label>
              <Select 
                value={departmentFilter} 
                onValueChange={setDepartmentFilter}
              >
                <SelectTrigger id="department">
                  <SelectValue placeholder="Filter by department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Results count and actions */}
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">
                Showing {filteredRequests.length} of {requests.length} requests
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={selectedRequests.length === 0}>
                Bulk Approve
              </Button>
              <Button variant="outline" size="sm" disabled={selectedRequests.length === 0}>
                Export Selected
              </Button>
            </div>
          </div>
          
          {/* Table */}
          <OvertimeRequestsTable 
            filteredRequests={filteredRequests}
            selectedRequests={selectedRequests}
            toggleSelectRequest={toggleSelectRequest}
            toggleSelectAll={toggleSelectAll}
          />
        </div>
      </CardContent>
    </Card>
  )
}
