
import { useState } from "react";
import { useAuth } from "@/contexts/auth";
import { UserRole } from "@/types";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Building, Users, ListChecks, ShieldCheck, Crown } from "lucide-react";

export function RoleSwitch() {
  const { user, switchRole } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  
  if (!user) return null;
  
  // Only show the role switch if user is app_owner
  const canSwitchRoles = user.role === 'app_owner';
  
  if (!canSwitchRoles) return null;
  
  const handleRoleChange = (role: UserRole) => {
    if (role !== user.role) {
      switchRole(role as UserRole);
    }
    setIsOpen(false);
  };

  return (
    <div className="flex items-center">
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            <RoleIcon role={user.role as UserRole} className="mr-2 h-4 w-4" />
            <span className="hidden md:inline">Switch Role</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleRoleChange("department_head" as UserRole)}>
            <Building className="mr-2 h-4 w-4" />
            <span>Department Head</span>
            {user.role === 'department_head' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange("plant_manager" as UserRole)}>
            <Users className="mr-2 h-4 w-4" />
            <span>Plant Manager</span>
            {user.role === 'plant_manager' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange("hr" as UserRole)}>
            <ListChecks className="mr-2 h-4 w-4" />
            <span>HR</span>
            {user.role === 'hr' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange("super_admin" as UserRole)}>
            <ShieldCheck className="mr-2 h-4 w-4" />
            <span>Super Admin</span>
            {user.role === 'super_admin' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleRoleChange("app_owner" as UserRole)}>
            <Crown className="mr-2 h-4 w-4" />
            <span>App Owner</span>
            {user.role === 'app_owner' && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function RoleIcon({ role, className }: { role: UserRole, className?: string }) {
  switch(role) {
    case 'department_head':
      return <Building className={className} />;
    case 'plant_manager':
      return <Users className={className} />;
    case 'hr':
      return <ListChecks className={className} />;
    case 'super_admin':
      return <ShieldCheck className={className} />;
    case 'app_owner':
      return <Crown className={className} />;
    default:
      return null;
  }
}

export default RoleSwitch;
