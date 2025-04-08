
import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/contexts/auth"
import { CompanySettings } from "@/components/settings/CompanySettings"
import { ShiftSettings } from "@/components/settings/ShiftSettings"
import { DepartmentSettings } from "@/components/settings/departments/DepartmentSettings"
import { HolidaySettings } from "@/components/settings/holidays/HolidaySettings"

const Settings = () => {
  const [activeTab, setActiveTab] = useState("company")
  const { user } = useAuth()
  const canEditSettings = user?.role === 'hr' || user?.role === 'super_admin'
  
  if (!canEditSettings) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
          <p className="text-muted-foreground">
            Configure application settings and preferences
          </p>
        </div>
        
        <Alert>
          <AlertDescription>
            Only HR and Administrators can access and modify system settings.
          </AlertDescription>
        </Alert>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
        <p className="text-muted-foreground">
          Configure application settings and preferences
        </p>
      </div>
      
      <Tabs defaultValue="company" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="shifts">Shifts</TabsTrigger>
          <TabsTrigger value="holidays">Holidays</TabsTrigger>
        </TabsList>
        
        <TabsContent value="company" className="space-y-6">
          <CompanySettings />
        </TabsContent>
        
        <TabsContent value="departments" className="space-y-6">
          <DepartmentSettings />
        </TabsContent>
        
        <TabsContent value="shifts" className="space-y-6">
          <ShiftSettings />
        </TabsContent>

        <TabsContent value="holidays" className="space-y-6">
          <HolidaySettings />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Settings
