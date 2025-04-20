import { useState, useMemo, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { OvertimeRequestsTable } from "./OvertimeRequestsTable"
import { useOvertime } from "@/contexts/overtime"
import { useAuth } from "@/contexts/auth"
import { Link } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ClockIcon, PlusCircleIcon } from "lucide-react"
import { UserRole } from "@/types"

export function OvertimeSection() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [departmentFilter, setDepartmentFilter] = useState<string>("all")
  const [selectedRequests, setSelectedRequests] = useState<string[]>([])
  const [sortField, setSortField] = useState<string>("date")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  
  const { user } = useAuth()
  const { overtimeRequests, loading, getAllRequests, getEmployeeMonthlyOvertimeHours } = useOvertime()
  const isPlantManager = user?.role === 'plant_manager'
  const isDepartmentHead = user?.role === 'department_head'
  const isSuperAdmin = user?.role === 'super_admin'
  
  // Get the appropriate requests based on user role
  const baseRequests = useMemo(() => {
    // For Plant Manager - show all overtime requests
    if (isPlantManager && typeof getAllRequests === 'function') {
      return getAllRequests();
    }
    
    // For Department Head - only show requests from their department
    if (isDepartmentHead) {
      return overtimeRequests.filter(req => req.department === user?.department);
    }
    
    // For Super Admin - only show requests created by plant manager or exceeding threshold
    if (isSuperAdmin && typeof getAllRequests === 'function') {
      const allRequests = getAllRequests();
      const THRESHOLD_HOURS = 104; // TODO: Replace with dynamic threshold from config/context

      return allRequests.filter(req => {
        // Check if the request was created by a plant manager
        const isCreatedByPlantManager = req.created_by_role?.toLowerCase() === 'plant_manager';

        // Check if the employee's total hours for the request's month exceed the threshold
        const requestDate = req.date ? new Date(req.date) : new Date();
        const requestMonth = requestDate.getMonth();
        const requestYear = requestDate.getFullYear();
        const employeeIdForThresholdCheck = req.employeeId || req.submittedById;
        let exceedsThreshold = false;
        if (employeeIdForThresholdCheck && typeof getEmployeeMonthlyOvertimeHours === 'function') {
          const employeeMonthlyHours = getEmployeeMonthlyOvertimeHours(employeeIdForThresholdCheck, requestMonth, requestYear);
          exceedsThreshold = employeeMonthlyHours > THRESHOLD_HOURS;
        } else {
          console.warn(`Could not determine employee ID for threshold check for request ID: ${req.id}`);
        }

        // Only include if created by plant manager, exceeds threshold, or explicitly requires VP approval
        return isCreatedByPlantManager || exceedsThreshold || req.vp_approval_required === true;
      });
    }
    
    return overtimeRequests;
  }, [overtimeRequests, isPlantManager, isDepartmentHead, isSuperAdmin, getAllRequests, user?.department, getEmployeeMonthlyOvertimeHours]);
  
  // Memoize filtered and sorted results
  const filteredRequests = useMemo(() => {
    return baseRequests.filter(request => {
      const matchesSearch = 
        (request.employeeName?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
        (request.department?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        (request.justification?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || request.status === statusFilter
      
      // Department filter should be pre-filtered for department heads
      const matchesDepartment = isDepartmentHead 
        ? true 
        : departmentFilter === "all" || request.department === departmentFilter
      
      return matchesSearch && matchesStatus && matchesDepartment
    }).sort((a, b) => {
      if (sortField === "employee") {
        return sortDirection === "asc" 
          ? (a.employeeName || '').localeCompare(b.employeeName || '')
          : (b.employeeName || '').localeCompare(a.employeeName || '')
      }
      if (sortField === "department") {
        return sortDirection === "asc" 
          ? (a.department || '').localeCompare(b.department || '')
          : (b.department || '').localeCompare(a.department || '')
      }
      // Default sort by date
      const dateA = a.date ? new Date(a.date) : new Date(0);
      const dateB = b.date ? new Date(b.date) : new Date(0);
      return sortDirection === "asc" 
        ? dateA.getTime() - dateB.getTime()
        : dateB.getTime() - dateA.getTime()
    });
  }, [baseRequests, searchQuery, statusFilter, departmentFilter, sortField, sortDirection, isDepartmentHead]);
  
  // Memoize unique departments - for department heads, this should only show their department
  const departments = useMemo(() => {
    if (isDepartmentHead && user?.department) {
      return [user.department];
    }
    
    const deptSet = new Set<string>();
    baseRequests.forEach(req => {
      if (req.department) {
        deptSet.add(req.department);
      }
    });
    return Array.from(deptSet);
  }, [baseRequests, isDepartmentHead, user?.department]);

  // Memoize unique submitters
  const submitters = useMemo(() => {
    const submitterSet = new Set<string>();
    baseRequests.forEach(req => {
      if (req.created_by_name) {
        submitterSet.add(req.created_by_name);
      }
    });
    return Array.from(submitterSet);
  }, [baseRequests]);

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

  // Only render the requests table and filters for non-super_admin roles
  if (isSuperAdmin) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Overtime Management</CardTitle>
          <CardDescription>
            As Super Admin, you only approve high-threshold overtime requests routed to you. You do not create or view all requests here.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }
  
  // Zero state - no records but with helpful guidance
  if (baseRequests.length === 0 && !loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Overtime Management</CardTitle>
          <CardDescription>
            {isSuperAdmin 
              ? "View and manage high threshold overtime requests"
              : isPlantManager
                ? "View and manage all overtime requests"
                : "View and manage overtime requests for your department"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center space-y-6">
            <div className="bg-primary/10 p-4 rounded-full">
              <ClockIcon className="h-12 w-12 text-primary" />
            </div>
            
            <div className="space-y-2 max-w-md">
              <h3 className="text-xl font-semibold">No overtime requests yet</h3>
              
              {isSuperAdmin ? (
                <p className="text-muted-foreground">
                  No high threshold overtime requests currently need your attention.
                </p>
              ) : isPlantManager ? (
                <p className="text-muted-foreground">
                  No overtime requests have been submitted yet. Create a request to get started.
                </p>
              ) : (
                <p className="text-muted-foreground">
                  No overtime requests have been submitted for your department yet.
                </p>
              )}
            </div>
            
            {/* Hide create button for Super Admin/App Owner in zero state */}
            {!(isSuperAdmin || user?.role === 'app_owner') && (
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild variant="default">
                  <Link to="/submit-request" className="flex items-center">
                    <PlusCircleIcon className="mr-2 h-4 w-4" />
                    Create Overtime Request
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Loading or error states handled by the parent component
  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Overtime Requests</CardTitle>
          <CardDescription>Loading overtime data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Overtime Requests</CardTitle>
        <CardDescription>
          {isSuperAdmin 
            ? "View and manage high threshold overtime requests"
            : isPlantManager
              ? "View and manage all overtime requests"
              : `View and manage overtime requests for ${user?.department} department`}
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
                  {isSuperAdmin && <SelectItem value="pending_vp_approval">Pending VP Approval</SelectItem>}
                </SelectContent>
              </Select>
            </div>
            
            {!isDepartmentHead && (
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
            )}
          </div>
          
          {/* Results count and actions */}
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">
                Showing {filteredRequests.length} of {baseRequests.length} requests
              </p>
            </div>
            <div className="flex gap-2">
              {isPlantManager && (
                <Button variant="outline" size="sm" disabled={selectedRequests.length === 0}>
                  Bulk Approve
                </Button>
              )}
              <Button variant="outline" size="sm" disabled={selectedRequests.length === 0}>
                Export Selected
              </Button>
            </div>
          </div>
          
          {isSuperAdmin && (
            <Alert className="bg-amber-50 border-amber-200 mb-4">
              <AlertTitle className="text-amber-800">Super Admin View</AlertTitle>
              <AlertDescription className="text-amber-700">
                You are only seeing overtime requests that exceed the threshold hours or were submitted by a Plant Manager.
              </AlertDescription>
            </Alert>
          )}
          
          {/* Table */}
          <OvertimeRequestsTable 
            filteredRequests={filteredRequests}
            selectedRequests={selectedRequests}
            toggleSelectRequest={toggleSelectRequest}
            toggleSelectAll={toggleSelectAll}
            userRole={user?.role as UserRole}
            hideSubmittedByColumn={isDepartmentHead}
          />
        </div>
      </CardContent>
    </Card>
  )
}
