
import { useState } from "react"
import { 
  Check, 
  Filter, 
  MoreHorizontal, 
  PlusCircle, 
  SortAsc, 
  SortDesc,
  ChevronDown,
  Users,
  Clock,
  User,
  Edit,
  Move,
  ToggleRight
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserRole } from "@/types"
import DashboardTabs from "@/components/dashboard/DashboardTabs"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { EmployeeProfile } from "@/components/employee/EmployeeProfile"
import { EditEmployeeForm } from "@/components/employee/EditEmployeeForm"
import { OvertimeHistory } from "@/components/employee/OvertimeHistory"
import { ChangeDepartment } from "@/components/employee/ChangeDepartment"
import { ChangeStatus } from "@/components/employee/ChangeStatus"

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

// Mock users data
const mockUsers = [
  {
    id: '1',
    name: 'John Employee',
    email: 'john@example.com',
    role: 'employee',
    department: 'Production',
    shift: 'Morning',
    position: 'Assembler',
    status: 'Active',
    residency: 'Resident'
  },
  {
    id: '2',
    name: 'Mary Manager',
    email: 'mary@example.com',
    role: 'manager',
    department: 'Production',
    shift: 'Morning',
    position: 'Line Manager',
    status: 'Active',
    residency: 'Resident'
  },
  {
    id: '3',
    name: 'Steve Senior',
    email: 'steve@example.com',
    role: 'senior_management',
    department: 'Operations',
    shift: 'Day',
    position: 'Operations Director',
    status: 'Active',
    residency: 'Resident'
  },
  {
    id: '4',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'administrator',
    department: 'IT',
    shift: 'Day',
    position: 'System Administrator',
    status: 'Active',
    residency: 'Non-resident'
  },
  {
    id: '5',
    name: 'Sarah Smith',
    email: 'sarah@example.com',
    role: 'employee',
    department: 'Production',
    shift: 'Morning',
    position: 'Quality Control',
    status: 'On Leave',
    residency: 'Resident'
  },
  {
    id: '6',
    name: 'Carlos Rodriguez',
    email: 'carlos@example.com',
    role: 'employee',
    department: 'Production',
    shift: 'Evening',
    position: 'Machine Operator',
    status: 'Active',
    residency: 'Resident'
  },
  {
    id: '7',
    name: 'Emma Johnson',
    email: 'emma@example.com',
    role: 'employee',
    department: 'Production',
    shift: 'Morning',
    position: 'Logistics Coordinator',
    status: 'Active',
    residency: 'Resident'
  },
]

const departments = [
  'Production',
  'Operations',
  'IT',
  'HR',
  'Finance',
  'Logistics',
  'Customer Service',
  'Warehouse',
  'Assembly',
  'Packaging',
  'Quality',
  'Research'
]

const shifts = [
  'Morning',
  'Evening',
  'Night',
  'Day'
]

const overtimeTabs = [
  { id: "all", label: "All Requests" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" }
]

const EmployeeManagement = () => {
  const [activeTab, setActiveTab] = useState("employees")
  
  // Overtime state
  const [overtimeActiveTab, setOvertimeActiveTab] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedRequests, setSelectedRequests] = useState<string[]>([])
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null)
  const [sortField, setSortField] = useState<string | null>(null)
  
  // User management state
  const [users, setUsers] = useState(mockUsers)
  const [editUser, setEditUser] = useState<null | typeof mockUsers[0]>(null)
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'employee' as UserRole,
    department: 'Production',
    shift: 'Morning',
    position: '',
    status: 'Active',
    residency: 'Resident'
  })
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false)
  const [isOvertimeDialogOpen, setIsOvertimeDialogOpen] = useState(false)
  const [isChangeDeptDialogOpen, setIsChangeDeptDialogOpen] = useState(false)
  const [isChangeStatusDialogOpen, setIsChangeStatusDialogOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<null | typeof mockUsers[0]>(null)

  // Filter requests based on active tab and search term
  const filteredRequests = overtimeRequests
    .filter(request => {
      // Filter by tab
      if (overtimeActiveTab !== "all" && request.status !== overtimeActiveTab) return false
      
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
    switch(status.toLowerCase()) {
      case 'approved':
        return <Badge className="bg-green-600 hover:bg-green-700">Approved</Badge>
      case 'rejected':
        return <Badge className="bg-red-500 hover:bg-red-600">Rejected</Badge>
      case 'pending':
        return <Badge variant="outline" className="text-orange-600 border-orange-600">Pending</Badge>
      case 'active':
        return <Badge className="bg-green-600">Active</Badge>
      case 'on leave':
        return <Badge className="bg-yellow-500">On Leave</Badge>
      case 'terminated':
        return <Badge className="bg-red-600">Terminated</Badge>
      case 'suspended':
        return <Badge className="bg-orange-500">Suspended</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }
  
  // User management functions
  const handleRoleChange = (userId: string, newRole: UserRole) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, role: newRole } : user
    ))
    toast.success("User role updated successfully")
  }
  
  const handleDepartmentChange = (userId: string, newDepartment: string) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, department: newDepartment } : user
    ))
    toast.success("User department updated successfully")
  }
  
  const handleEditUser = (user: typeof mockUsers[0]) => {
    setSelectedEmployee(user)
    setIsEditDialogOpen(true)
  }
  
  const saveEditedUser = (updatedEmployee: any) => {
    setUsers(users.map(user => 
      user.id === updatedEmployee.id ? updatedEmployee : user
    ))
    
    setIsEditDialogOpen(false)
    toast.success("Employee information updated successfully")
  }
  
  const createNewUser = () => {
    // Check if email and name are filled
    if (!newUser.name.trim() || !newUser.email.trim() || !newUser.position.trim()) {
      toast.error("Please fill all required fields")
      return
    }
    
    // Create new user with mock ID
    const user = {
      ...newUser,
      id: `${Date.now()}`
    }
    
    setUsers([...users, user])
    setIsNewUserDialogOpen(false)
    
    // Reset form
    setNewUser({
      name: '',
      email: '',
      role: 'employee',
      department: 'Production',
      shift: 'Morning',
      position: '',
      status: 'Active',
      residency: 'Resident'
    })
    
    toast.success("New employee added successfully")
  }
  
  const deleteUser = (userId: string) => {
    if (confirm("Are you sure you want to delete this employee?")) {
      setUsers(users.filter(user => user.id !== userId))
      toast.success("Employee deleted successfully")
    }
  }

  const viewEmployeeProfile = (employee: typeof mockUsers[0]) => {
    setSelectedEmployee(employee)
    setIsProfileDialogOpen(true)
  }

  const viewOvertimeHistory = (employee: typeof mockUsers[0]) => {
    setSelectedEmployee(employee)
    setIsOvertimeDialogOpen(true)
  }

  const openChangeDepartmentDialog = (employee: typeof mockUsers[0]) => {
    setSelectedEmployee(employee)
    setIsChangeDeptDialogOpen(true)
  }

  const openChangeStatusDialog = (employee: typeof mockUsers[0]) => {
    setSelectedEmployee(employee)
    setIsChangeStatusDialogOpen(true)
  }

  const saveDepartmentChange = (userId: string, newDepartment: string, reason: string) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, department: newDepartment } : user
    ))
    setIsChangeDeptDialogOpen(false)
    toast.success(`Department changed to ${newDepartment} successfully`)
  }

  const saveStatusChange = (userId: string, newStatus: string, reason: string) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, status: newStatus } : user
    ))
    setIsChangeStatusDialogOpen(false)
    toast.success(`Status changed to ${newStatus} successfully`)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Employee Management</h1>
          <p className="text-muted-foreground">
            Manage employees, user accounts, and overtime requests
          </p>
        </div>
        
        <Dialog open={isNewUserDialogOpen} onOpenChange={setIsNewUserDialogOpen}>
          <DialogTrigger asChild>
            <Button>Add New Employee</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle>Add New Employee</DialogTitle>
              <DialogDescription>
                Create a new employee account with the appropriate role and department.
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input 
                  id="name" 
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  placeholder="Enter full name"
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="email">Email *</Label>
                <Input 
                  id="email" 
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  placeholder="Enter email address"
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>
                <Select 
                  value={newUser.role} 
                  onValueChange={(value: UserRole) => setNewUser({...newUser, role: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="senior_management">Senior Management</SelectItem>
                    <SelectItem value="administrator">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="department">Department</Label>
                <Select 
                  value={newUser.department} 
                  onValueChange={(value: string) => setNewUser({...newUser, department: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="shift">Shift</Label>
                <Select 
                  value={newUser.shift} 
                  onValueChange={(value: string) => setNewUser({...newUser, shift: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select shift" />
                  </SelectTrigger>
                  <SelectContent>
                    {shifts.map(shift => (
                      <SelectItem key={shift} value={shift}>{shift}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="position">Position *</Label>
                <Input 
                  id="position" 
                  value={newUser.position}
                  onChange={(e) => setNewUser({...newUser, position: e.target.value})}
                  placeholder="Enter position"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={newUser.status} 
                  onValueChange={(value: string) => setNewUser({...newUser, status: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="On Leave">On Leave</SelectItem>
                    <SelectItem value="Terminated">Terminated</SelectItem>
                    <SelectItem value="Suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="residency">Residency</Label>
                <Select 
                  value={newUser.residency} 
                  onValueChange={(value: string) => setNewUser({...newUser, residency: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select residency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Resident">Resident</SelectItem>
                    <SelectItem value="Non-resident">Non-resident</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewUserDialogOpen(false)}>Cancel</Button>
              <Button onClick={createNewUser}>Create Employee</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      <Tabs defaultValue="employees" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full md:w-auto grid-cols-2">
          <TabsTrigger value="employees" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span>Employees</span>
          </TabsTrigger>
          <TabsTrigger value="overtime" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>Overtime</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="employees" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Employee Accounts</CardTitle>
              <CardDescription>View and manage all employee accounts</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map(user => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          {user.name}
                        </div>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Select 
                          value={user.role} 
                          onValueChange={(value: UserRole) => handleRoleChange(user.id, value)}
                        >
                          <SelectTrigger className="w-32 h-8">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="employee">Employee</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="senior_management">Senior Management</SelectItem>
                            <SelectItem value="administrator">Administrator</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>{user.department}</TableCell>
                      <TableCell>{user.position}</TableCell>
                      <TableCell>
                        {getStatusBadge(user.status || 'Active')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => viewEmployeeProfile(user)}>
                                <User className="mr-2 h-4 w-4" />
                                View Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditUser(user)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit employee
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => viewOvertimeHistory(user)}>
                                <Clock className="mr-2 h-4 w-4" />
                                View overtime history
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openChangeDepartmentDialog(user)}>
                                <Move className="mr-2 h-4 w-4" />
                                Change department
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openChangeStatusDialog(user)}>
                                <ToggleRight className="mr-2 h-4 w-4" />
                                Change status
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="overtime" className="mt-6">
          <DashboardTabs
            tabs={overtimeTabs}
            activeTab={overtimeActiveTab}
            onChange={setOvertimeActiveTab}
          />
          
          <Card className="mt-6">
            <CardHeader className="pb-2">
              <CardTitle>Overtime Requests</CardTitle>
              <CardDescription>
                View and manage all overtime requests across departments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <div className="relative w-full max-w-sm">
                  <Input
                    placeholder="Filter requests..."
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
        </TabsContent>
      </Tabs>
      
      {/* Employee Profile Dialog */}
      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent className="sm:max-w-[900px]">
          {selectedEmployee && (
            <EmployeeProfile 
              employee={selectedEmployee} 
              onClose={() => setIsProfileDialogOpen(false)} 
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Edit Employee Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Edit Employee</DialogTitle>
            <DialogDescription>
              Update employee information and settings
            </DialogDescription>
          </DialogHeader>
          
          {selectedEmployee && (
            <EditEmployeeForm 
              employee={selectedEmployee}
              onSave={saveEditedUser}
              onCancel={() => setIsEditDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Overtime History Dialog */}
      <Dialog open={isOvertimeDialogOpen} onOpenChange={setIsOvertimeDialogOpen}>
        <DialogContent className="sm:max-w-[900px]">
          {selectedEmployee && (
            <OvertimeHistory 
              employee={selectedEmployee}
              onClose={() => setIsOvertimeDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Change Department Dialog */}
      <Dialog open={isChangeDeptDialogOpen} onOpenChange={setIsChangeDeptDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          {selectedEmployee && (
            <ChangeDepartment 
              employee={selectedEmployee}
              onSave={saveDepartmentChange}
              onCancel={() => setIsChangeDeptDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Change Status Dialog */}
      <Dialog open={isChangeStatusDialogOpen} onOpenChange={setIsChangeStatusDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          {selectedEmployee && (
            <ChangeStatus 
              employee={selectedEmployee}
              onSave={saveStatusChange}
              onCancel={() => setIsChangeStatusDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default EmployeeManagement
