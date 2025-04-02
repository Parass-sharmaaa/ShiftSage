
import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { UserRole } from "@/types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Users, Building } from "lucide-react"
import { getRoleLabel } from "@/lib/utils"

export function RoleSwitch() {
  const { user, switchRole } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  
  if (!user) return null
  
  const handleRoleChange = (role: UserRole) => {
    if (role !== user.role) {
      switchRole(role)
    }
    setIsOpen(false)
  }

  // Quick switch between department_head and plant_manager (replaces employee/manager)
  const handleQuickSwitch = () => {
    const newRole = user.role === 'department_head' ? 'plant_manager' : 'department_head'
    switchRole(newRole)
  }
  
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 mr-2 border rounded-md p-2">
        <Label htmlFor="role-toggle" className="text-xs text-muted-foreground hidden sm:inline-block">
          {user.role === 'department_head' ? 'Department Head' : 'Plant Manager'}
        </Label>
        
        <Switch
          id="role-toggle"
          checked={user.role !== 'department_head'}
          onCheckedChange={handleQuickSwitch}
        />
        
        <Building 
          className={`h-4 w-4 ${user.role === 'department_head' ? 'text-primary' : 'text-muted-foreground'}`}
        />
        
        <Users 
          className={`h-4 w-4 ${user.role !== 'department_head' ? 'text-primary' : 'text-muted-foreground'}`}
        />
      </div>
      
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            All Roles
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => handleRoleChange('department_head')}>
            <Building className="mr-2 h-4 w-4" />
            <span>Department Head</span>
            {user.role === 'department_head' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange('plant_manager')}>
            <Users className="mr-2 h-4 w-4" />
            <span>Plant Manager</span>
            {user.role === 'plant_manager' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange('hr')}>
            <Users className="mr-2 h-4 w-4" />
            <span>HR</span>
            {user.role === 'hr' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange('senior_management')}>
            <Users className="mr-2 h-4 w-4" />
            <span>Senior Management</span>
            {user.role === 'senior_management' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange('vp')}>
            <Users className="mr-2 h-4 w-4" />
            <span>VP</span>
            {user.role === 'vp' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange('administrator')}>
            <Users className="mr-2 h-4 w-4" />
            <span>Administrator</span>
            {user.role === 'administrator' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default RoleSwitch
