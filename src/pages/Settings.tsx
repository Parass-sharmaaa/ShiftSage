
import { useState } from "react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const Settings = () => {
  const [activeTab, setActiveTab] = useState("general")
  
  // General settings
  const [companyName, setCompanyName] = useState("ShiftSage Inc.")
  const [weekStartDay, setWeekStartDay] = useState("monday")
  const [defaultDepartment, setDefaultDepartment] = useState("Production")
  const [maxOvertimeHours, setMaxOvertimeHours] = useState("20")
  
  // Email settings
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [emailDigest, setEmailDigest] = useState(true)
  const [emailTemplate, setEmailTemplate] = useState(
    "Dear {employee_name},\n\nYour overtime request for {date} has been {status}.\n\n{approver_comment}\n\nRegards,\nShiftSage Team"
  )
  
  // System settings
  const [autoApproveThreshold, setAutoApproveThreshold] = useState("")
  const [dataRetentionPeriod, setDataRetentionPeriod] = useState("365")
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [debugMode, setDebugMode] = useState(false)
  
  const saveGeneralSettings = () => {
    // In a real app, this would send the data to the server
    toast.success("General settings saved successfully")
  }
  
  const saveEmailSettings = () => {
    // In a real app, this would send the data to the server
    toast.success("Email settings saved successfully")
  }
  
  const saveSystemSettings = () => {
    // In a real app, this would send the data to the server
    toast.success("System settings saved successfully")
  }
  
  const clearAllData = () => {
    if (confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      // In a real app, this would send a request to clear all data
      toast.success("All data has been cleared")
    }
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
        <p className="text-muted-foreground">
          Configure application settings and preferences
        </p>
      </div>
      
      <Tabs defaultValue="general" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Configure basic application settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-3">
                <Label htmlFor="company-name">Company Name</Label>
                <Input 
                  id="company-name" 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
              
              <div className="grid gap-3">
                <Label htmlFor="week-start">Week Start Day</Label>
                <Select 
                  value={weekStartDay} 
                  onValueChange={setWeekStartDay}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select start day" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sunday">Sunday</SelectItem>
                    <SelectItem value="monday">Monday</SelectItem>
                    <SelectItem value="saturday">Saturday</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-3">
                <Label htmlFor="default-department">Default Department</Label>
                <Select 
                  value={defaultDepartment} 
                  onValueChange={setDefaultDepartment}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Production">Production</SelectItem>
                    <SelectItem value="Operations">Operations</SelectItem>
                    <SelectItem value="IT">IT</SelectItem>
                    <SelectItem value="HR">HR</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-3">
                <Label htmlFor="max-overtime">Max Overtime Hours (per week)</Label>
                <Input 
                  id="max-overtime" 
                  type="number" 
                  value={maxOvertimeHours}
                  onChange={(e) => setMaxOvertimeHours(e.target.value)}
                />
              </div>
              
              <Button onClick={saveGeneralSettings}>Save General Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="email" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Notification Settings</CardTitle>
              <CardDescription>Configure email notifications and templates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-2">
                <Switch
                  id="email-notifications"
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
                <Label htmlFor="email-notifications">
                  Enable Email Notifications
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="email-digest"
                  checked={emailDigest}
                  onCheckedChange={setEmailDigest}
                />
                <Label htmlFor="email-digest">
                  Send Daily Digest Email
                </Label>
              </div>
              
              <div className="grid gap-3">
                <Label htmlFor="email-template">Email Template</Label>
                <Textarea 
                  id="email-template" 
                  rows={8}
                  value={emailTemplate}
                  onChange={(e) => setEmailTemplate(e.target.value)}
                  placeholder="Enter email template..."
                />
                <p className="text-sm text-muted-foreground">
                  Available variables: {'{employee_name}'}, {'{date}'}, {'{status}'}, {'{approver_comment}'}
                </p>
              </div>
              
              <Button onClick={saveEmailSettings}>Save Email Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="system" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Settings</CardTitle>
              <CardDescription>Configure advanced system settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-3">
                <Label htmlFor="auto-approve">Auto-Approve Threshold (hours)</Label>
                <Input 
                  id="auto-approve" 
                  type="number" 
                  placeholder="Leave empty to disable auto-approval"
                  value={autoApproveThreshold}
                  onChange={(e) => setAutoApproveThreshold(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Overtime requests below this threshold will be automatically approved. Leave empty to disable.
                </p>
              </div>
              
              <div className="grid gap-3">
                <Label htmlFor="data-retention">Data Retention Period (days)</Label>
                <Input 
                  id="data-retention" 
                  type="number" 
                  value={dataRetentionPeriod}
                  onChange={(e) => setDataRetentionPeriod(e.target.value)}
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="maintenance-mode"
                  checked={maintenanceMode}
                  onCheckedChange={setMaintenanceMode}
                />
                <Label htmlFor="maintenance-mode">
                  Maintenance Mode
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="debug-mode"
                  checked={debugMode}
                  onCheckedChange={setDebugMode}
                />
                <Label htmlFor="debug-mode">
                  Debug Mode
                </Label>
              </div>
              
              <Button onClick={saveSystemSettings}>Save System Settings</Button>
              
              <div className="pt-6 border-t">
                <h3 className="text-lg font-medium mb-4">Danger Zone</h3>
                <Button 
                  variant="destructive" 
                  onClick={clearAllData}
                >
                  Clear All Data
                </Button>
                <p className="text-sm text-muted-foreground mt-2">
                  This will permanently delete all requests and user data. Use with caution.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Settings
