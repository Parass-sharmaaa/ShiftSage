import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Users, Building, ListChecks, ShieldCheck } from "lucide-react";
export function RoleSwitch() {
  const {
    user,
    switchRole
  } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  if (!user) return null;
  const handleRoleChange = (role: UserRole) => {
    if (role !== user.role) {
      switchRole(role);
    }
    setIsOpen(false);
  };

  // Quick switch between department_head and plant_manager
  const handleQuickSwitch = () => {
    const newRole = user.role === 'department_head' ? 'plant_manager' : 'department_head';
    switchRole(newRole);
  };
  return <div className="flex items-center gap-2">
      
      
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
            <ListChecks className="mr-2 h-4 w-4" />
            <span>HR</span>
            {user.role === 'hr' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange('super_admin')}>
            <ShieldCheck className="mr-2 h-4 w-4" />
            <span>Super Admin</span>
            {user.role === 'super_admin' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>;
}
export default RoleSwitch;