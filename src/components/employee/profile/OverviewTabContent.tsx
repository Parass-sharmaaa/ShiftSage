
interface OverviewTabContentProps {
  employee: {
    id: string;
    email: string;
    phone?: string;
    hireDate?: string;
    bio?: string;
  }
}

export function OverviewTabContent({ employee }: OverviewTabContentProps) {
  return (
    <div className="space-y-6">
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
    </div>
  )
}
