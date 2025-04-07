import { useState, useEffect, useMemo, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { OvertimeRequest, OvertimeStatus } from "@/types"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ArrowDownIcon, ArrowUpIcon, CheckCircleIcon, XCircleIcon, ClockIcon, UserPlusIcon, PlusCircleIcon } from "lucide-react"
import { OvertimeRequestsTable } from "./OvertimeRequestsTable"
import { useOvertime } from "@/contexts/overtime"
import { useAuth } from "@/contexts/auth"
import { Link } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface OvertimeSectionProps {
  // you can add props here if needed
}

export function OvertimeSection({}: OvertimeSectionProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [departmentFilter, setDepartmentFilter] = useState<string>("all")
  const [selectedRequests, setSelectedRequests] = useState<string[]>([])
  const [sortField, setSortField] = useState<string>("date")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  
  const { user } = useAuth()
  const { overtimeRequests, loading, employees, getAllRequests } = useOvertime()
  const isSuperAdmin = user?.role === 'super_admin'
  
  // Get all requests or department requests based on user role
  const requestsToDisplay = useMemo(() => {
    if (isSuperAdmin && typeof getAllRequests === 'function') {
      return getAllRequests();
    }
    return overtimeRequests;
  }, [overtimeRequests, isSuperAdmin, getAllRequests]);
  
  // Memoize filtered and sorted results
  const filteredRequests = useMemo(() => {
    return requestsToDisplay.filter(request => {
      const matchesSearch = 
        (request.employeeName?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
        (request.department?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        (request.justification?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || request.status === statusFilter
      const matchesDepartment = departmentFilter === "all" || request.department === departmentFilter
      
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
  }, [requestsToDisplay, searchQuery, statusFilter, departmentFilter, sortField, sortDirection]);
  
  // Memoize unique departments
  const departments = useMemo(() => {
    const deptSet = new Set<string>();
    requestsToDisplay.forEach(req => {
      if (req.department) {
        deptSet.add(req.department);
      }
    });
    return Array.from(deptSet);
  }, [requestsToDisplay]);
  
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

  // Zero state - no records but with helpful guidance
  if (requestsToDisplay.length === 0 && !loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Overtime Management</CardTitle>
          <CardDescription>
            {isSuperAdmin 
              ? "Set up your organization's overtime tracking system"
              : "View and manage overtime requests across all departments"}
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
                  Get started by adding employees to the system and then creating overtime requests
                </p>
              ) : (
                <p className="text-muted-foreground">
                  No overtime requests have been submitted yet. Create your first request to get started.
                </p>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              {isSuperAdmin && (
                <Button asChild variant="default">
                  <Link to="/employee-management" className="flex items-center">
                    <UserPlusIcon className="mr-2 h-4 w-4" />
                    Add Employees
                  </Link>
                </Button>
              )}
              
              <Button asChild variant={isSuperAdmin ? "outline" : "default"}>
                <Link to="/submit-request" className="flex items-center">
                  <PlusCircleIcon className="mr-2 h-4 w-4" />
                  Create Overtime Request
                </Link>
              </Button>
            </div>
          </div>
          
          {isSuperAdmin && employees.length === 0 && (
            <Alert className="mt-8 bg-amber-50 border-amber-200">
              <AlertTitle className="text-amber-800">Setup Required</AlertTitle>
              <AlertDescription className="text-amber-700">
                <p className="mb-2">You need to add employees before you can create overtime requests.</p>
                <Button asChild size="sm" variant="outline" className="bg-amber-100 border-amber-300 hover:bg-amber-200 text-amber-800">
                  <Link to="/employee-management">
                    Go to Employee Management
                  </Link>
                </Button>
              </AlertDescription>
            </Alert>
          )}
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
            ? "View and manage overtime requests across all departments"
            : "View and manage overtime requests for your department"}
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
                Showing {filteredRequests.length} of {requestsToDisplay.length} requests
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
