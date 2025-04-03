
export interface CompanySettings {
  id: string;
  company_name: string;
  max_overtime_hours: number;
  week_start_day: string;
  default_department: string;
  created_at: string;
  updated_at: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  created_at?: string;
  updated_at?: string;
}

export type OvertimeStatus = 'pending' | 'pending_vp_approval' | 'approved' | 'rejected';

export interface OvertimeRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  hours: number;
  startTime?: string;
  endTime?: string;
  justification: string;
  status: OvertimeStatus;
  submittedAt: string;
  updatedAt?: string;
  submittedById?: string;
  submittedByName?: string;
  approverId?: string;
  approverName?: string;
  approverComment?: string;
}

export type UserRole = 'department_head' | 'plant_manager' | 'hr' | 'super_admin';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department?: string;
  position?: string;
  employeeId?: string;
  avatar?: string;
  isActive: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface OvertimeByDepartment {
  department: string;
  hours: number;
  percentage: number;
}

export interface OvertimeTrend {
  date: string;
  hours: number;
}

export interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  totalHours: number;
  approvedHours: number;
}

export interface ProductivityMetric {
  month: string;
  productivityIndex: number;
  unitsProduced: number;
}

export interface CostAnalysisData {
  month: string;
  actualCost: number;
  budget: number;
  variance: number;
}

export interface AnalyticsSummary {
  totalOvertimeCost: number;
  totalOvertimeCostTrend: number;
  avgOvertimeHoursPerEmployee: number;
  avgOvertimeHoursTrend: number;
  productivityIndex: number;
  productivityIndexTrend: number;
  overtimeApprovalRate: number;
  overtimeApprovalRateTrend: number;
}

export interface DepartmentComparison {
  department: string;
  hours: number;
  cost: number;
  perEmployee: number;
  color: string;
}

export interface ShiftOvertimeTrend {
  month: string;
  morningShift: number;
  afternoonShift: number;
  nightShift: number;
}

export interface ResidencyData {
  category: string;
  value: number;
  percentage: number;
  color: string;
}

export interface WorkerType {
  id: string;
  name: string;
  max_overtime_hours: number;
  requires_vp_approval_threshold: number;
  requires_approval: boolean;
}

export interface EmployeeOvertimeCompliance {
  compliant: boolean;
  currentMonthHours: number;
  monthlyLimit: number;
  weeklyHours: number;
  weeklyLimit: number;
  consecutiveDaysWorked: number;
  maxConsecutiveDays: number;
  lastRestDay?: string;
  requiredRestDays: number;
}

export interface OvertimeAnalytics {
  byDepartment: OvertimeByDepartment[];
  byEmployee: {
    name: string;
    hours: number;
    cost: number;
  }[];
  byMonth: OvertimeTrend[];
  summary: {
    totalCost: number;
    costPerHour: number;
    averageHoursPerEmployee: number;
    approvalRate: number;
  };
  productivity: ProductivityMetric[];
  costAnalysis: CostAnalysisData[];
}

// Now let's fix the OvertimeSection component that has property name mismatches

<lov-write file_path="src/components/overtime/OvertimeSection.tsx">
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { OvertimeRequest } from "@/types"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ArrowDownIcon, ArrowUpIcon, CheckCircledIcon, CrossCircledIcon, ClockIcon } from "@radix-ui/react-icons"
import { OvertimeRequestsTable } from "./OvertimeRequestsTable"

interface OvertimeSectionProps {
  // you can add props here if needed
}

// This is just a mock implementation - the actual data would come from your API
const getMockRequests = () => {
  return [
    {
      id: "1",
      employeeName: "John Doe",
      department: "Engineering",
      date: "2023-06-15",
      hours: 2.5,
      justification: "Urgent deployment",
      status: "approved"
    },
    {
      id: "2",
      employeeName: "Jane Smith",
      department: "Customer Support",
      date: "2023-06-14",
      hours: 1.5,
      justification: "High ticket volume",
      status: "pending"
    },
    {
      id: "3",
      employeeName: "Bob Johnson",
      department: "Engineering",
      date: "2023-06-13",
      hours: 3,
      justification: "Server maintenance",
      status: "rejected"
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
    // Fetch requests
    const fetchedRequests = getMockRequests()
    setRequests(fetchedRequests)
  }, [])
  
  // Filter requests based on search, status, and department filters
  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          request.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          request.justification.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || request.status === statusFilter
    const matchesDepartment = departmentFilter === "all" || request.department === departmentFilter
    
    return matchesSearch && matchesStatus && matchesDepartment
  })
  
  // Sort filtered requests
  const sortedRequests = [...filteredRequests].sort((a, b) => {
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
    // Add more sort fields as needed
    
    // Default sort by date
    return sortDirection === "asc" 
      ? new Date(a.date).getTime() - new Date(b.date).getTime()
      : new Date(b.date).getTime() - new Date(a.date).getTime()
  })
  
  const toggleSelectRequest = (requestId: string) => {
    setSelectedRequests(prev => 
      prev.includes(requestId) 
        ? prev.filter(id => id !== requestId)
        : [...prev, requestId]
    )
  }
  
  const toggleSelectAll = () => {
    if (selectedRequests.length === filteredRequests.length) {
      setSelectedRequests([])
    } else {
      setSelectedRequests(filteredRequests.map(req => req.id))
    }
  }
  
  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }
  
  // Get unique departments for filter
  const departments = Array.from(new Set(requests.map(req => req.department)))
  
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
            filteredRequests={sortedRequests}
            selectedRequests={selectedRequests}
            toggleSelectRequest={toggleSelectRequest}
            toggleSelectAll={toggleSelectAll}
          />
        </div>
      </CardContent>
    </Card>
  )
}
