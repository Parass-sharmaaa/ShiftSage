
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
import { UserRound, Users } from "lucide-react"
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

  // Quick switch between employee and manager (most common)
  const handleQuickSwitch = () => {
    const newRole = user.role === 'employee' ? 'manager' : 'employee'
    switchRole(newRole)
  }
  
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 mr-2 border rounded-md p-2">
        <Label htmlFor="role-toggle" className="text-xs text-muted-foreground hidden sm:inline-block">
          {user.role === 'employee' ? 'Employee' : 'Manager'}
        </Label>
        
        <Switch
          id="role-toggle"
          checked={user.role !== 'employee'}
          onCheckedChange={handleQuickSwitch}
        />
        
        <UserRound 
          className={`h-4 w-4 ${user.role === 'employee' ? 'text-primary' : 'text-muted-foreground'}`}
        />
        
        <Users 
          className={`h-4 w-4 ${user.role !== 'employee' ? 'text-primary' : 'text-muted-foreground'}`}
        />
      </div>
      
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            All Roles
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => handleRoleChange('employee')}>
            <UserRound className="mr-2 h-4 w-4" />
            <span>Employee</span>
            {user.role === 'employee' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange('manager')}>
            <Users className="mr-2 h-4 w-4" />
            <span>Manager</span>
            {user.role === 'manager' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange('senior_management')}>
            <Users className="mr-2 h-4 w-4" />
            <span>Senior Management</span>
            {user.role === 'senior_management' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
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
