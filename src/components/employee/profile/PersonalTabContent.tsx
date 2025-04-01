
interface PersonalTabContentProps {
  employee: {
    name: string;
    email: string;
    phone?: string;
    position: string;
    department: string;
    status?: string;
    residency?: string;
    address?: string;
    hireDate?: string;
    bio?: string;
  }
}

export function PersonalTabContent({ employee }: PersonalTabContentProps) {
  return (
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
  )
}
