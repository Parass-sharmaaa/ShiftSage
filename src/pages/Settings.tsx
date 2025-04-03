
import { useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/contexts/AuthContext"
import { CompanySettings } from "@/components/settings/CompanySettings"

const Settings = () => {
  const { user } = useAuth()
  const canEditSettings = user?.role === 'hr' || user?.role === 'super_admin'
  
  if (!canEditSettings) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Company Settings</h1>
          <p className="text-muted-foreground">
            Configure company information and policies
          </p>
        </div>
        
        <Alert>
          <AlertDescription>
            Only HR and Administrators can access and modify company settings.
          </AlertDescription>
        </Alert>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Company Settings</h1>
        <p className="text-muted-foreground">
          Configure company information and policies
        </p>
      </div>
      
      <CompanySettings />
    </div>
  )
}

export default Settings
