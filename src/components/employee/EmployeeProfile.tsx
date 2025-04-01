
import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

// Mock data for employee overtime history
const overtimeHistory = [
  {
    id: "OT-001",
    date: "2025-03-29",
    hours: 4.5,
    reason: "Production deadline",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-28",
  },
  {
    id: "OT-015",
    date: "2025-03-22",
    hours: 3,
    reason: "Inventory count",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-21",
  },
  {
    id: "OT-023",
    date: "2025-03-15",
    hours: 2.5,
    reason: "Equipment maintenance",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-14",
  },
  {
    id: "OT-037",
    date: "2025-03-08",
    hours: 5,
    reason: "Special order processing",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-07",
  },
  {
    id: "OT-042",
    date: "2025-03-01",
    hours: 3.5,
    reason: "Month-end reporting",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-02-28",
  },
  {
    id: "OT-056",
    date: "2025-02-22",
    hours: 2,
    reason: "Training new employees",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-02-21",
  },
  {
    id: "OT-064",
    date: "2025-02-15",
    hours: 4,
    reason: "System upgrade",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-02-14",
  },
]

interface EmployeeProfileProps {
  employee: {
    id: string
    name: string
    email: string
    role: string
    department: string
    shift: string
    position: string
    phone?: string
    hireDate?: string
    status?: string
    residency?: string
    address?: string
    bio?: string
  }
  onClose: () => void
}

export function EmployeeProfile({ employee, onClose }: EmployeeProfileProps) {
  const [activeTab, setActiveTab] = useState("overview");
  
  // Add logging for component lifecycle and error tracking
  useEffect(() => {
    console.log('EmployeeProfile mounted:', employee?.id);
    
    return () => {
      console.log('EmployeeProfile unmounting:', employee?.id);
    };
  }, [employee]);

  // Safely handle tab changes
  const handleTabChange = (value: string) => {
    console.log('Changing tab to:', value);
    try {
      setActiveTab(value);
    } catch (error) {
      console.error('Error changing tab:', error);
    }
  };

  const handleExport = () => {
    console.log('Exporting employee profile:', employee?.id);
    try {
      // Export logic here
      toast.success("Employee profile exported successfully");
    } catch (error) {
      console.error('Error exporting profile:', error);
      toast.error("Failed to export employee profile");
    }
  };

  // Safely handle close
  const handleClose = () => {
    console.log('Closing employee profile:', employee?.id);
    try {
      onClose();
    } catch (error) {
      console.error('Error closing profile:', error);
      toast.error("Error closing dialog");
    }
  };

  // Safety check in case employee is null
  if (!employee) {
    console.error('Employee profile rendered with null employee');
    return <div className="p-4">Employee data not available</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center sm:flex-row sm:items-start gap-4">
        <Avatar className="h-24 w-24">
          <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
        </Avatar>
        
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="text-2xl font-bold">{employee.name}</h2>
          <p className="text-muted-foreground">
            {employee.position} • {employee.department}
          </p>
          
          <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-2">
            <Badge variant="outline" className="bg-black text-white">
              {employee.status || "active"}
            </Badge>
            <Badge variant="outline">
              {employee.residency || "Resident"}
            </Badge>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="personal">Personal Details</TabsTrigger>
          <TabsTrigger value="overtime">Overtime History</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Employee ID</p>
              <p className="font-medium">EMP-{employee.id.padStart(3, '0')}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{employee.email}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-medium">{employee.phone || "(555) 123-4567"}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Hire Date</p>
              <p className="font-medium">{employee.hireDate || "2022-03-15"}</p>
            </div>
            
            <div className="space-y-1 md:col-span-2">
              <p className="text-sm text-muted-foreground">Bio</p>
              <p className="font-medium">{employee.bio || "Experienced team lead with 5+ years in manufacturing assembly operations."}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Overtime Summary</h3>
              <p className="text-sm text-muted-foreground mb-1">Last 30 days</p>
              <div className="flex items-baseline">
                <span className="text-3xl font-bold">12.5 hours</span>
                <span className="ml-2 text-sm text-green-600">+2.5 hours from previous period</span>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Productivity Index</h3>
              <p className="text-sm text-muted-foreground mb-1">Based on completed tasks</p>
              <div className="flex items-baseline">
                <span className="text-3xl font-bold">0.92</span>
                <span className="ml-2 text-sm text-green-600">+0.03 from previous period</span>
              </div>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="personal">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Full Name</p>
              <p className="font-medium">{employee.name}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{employee.email}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-medium">{employee.phone || "(555) 123-4567"}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Position</p>
              <p className="font-medium">{employee.position}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Department</p>
              <p className="font-medium">{employee.department}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Status</p>
              <p className="font-medium">{employee.status || "Active"}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Residency</p>
              <p className="font-medium">{employee.residency || "Resident"}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Address</p>
              <p className="font-medium">{employee.address || "123 Main St, Springfield, IL"}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Hire Date</p>
              <p className="font-medium">{employee.hireDate || "2022-03-15"}</p>
            </div>
            
            <div className="space-y-1 md:col-span-2">
              <p className="text-sm text-muted-foreground">Bio</p>
              <p className="font-medium">{employee.bio || "Experienced team lead with 5+ years in manufacturing assembly operations."}</p>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="overtime">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Overtime Records</h3>
              <p className="text-sm text-muted-foreground">Showing {overtimeHistory.length} records</p>
            </div>
            
            <div className="border rounded-md">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-muted/50 border-b">
                      <th className="text-left p-3 text-sm font-medium">Request ID</th>
                      <th className="text-left p-3 text-sm font-medium">Date</th>
                      <th className="text-left p-3 text-sm font-medium">Hours</th>
                      <th className="text-left p-3 text-sm font-medium">Reason</th>
                      <th className="text-left p-3 text-sm font-medium">Status</th>
                      <th className="text-left p-3 text-sm font-medium">Approved By</th>
                      <th className="text-left p-3 text-sm font-medium">Approved Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overtimeHistory.map((record) => (
                      <tr key={record.id} className="border-b">
                        <td className="p-3">{record.id}</td>
                        <td className="p-3">{record.date}</td>
                        <td className="p-3">{record.hours}</td>
                        <td className="p-3">{record.reason}</td>
                        <td className="p-3">
                          <Badge variant="outline" className="bg-black text-white">
                            {record.status}
                          </Badge>
                        </td>
                        <td className="p-3">{record.approvedBy}</td>
                        <td className="p-3">{record.approvedDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="flex justify-end gap-2 mt-6">
        <Button variant="outline" onClick={handleClose}>Close</Button>
        <Button onClick={handleExport}>Export Profile</Button>
      </div>
    </div>
  );
}
