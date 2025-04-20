import { UserRole } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getRoleLabel } from "@/lib/utils";
import { useAuth } from "@/contexts/auth";

interface RoleSelectorProps {
  role: UserRole;
  onChange: (value: UserRole) => void;
}

// Define roles assignable by highest permission (excluding super_admin/app_owner)
const assignableRoles: UserRole[] = [
  "employee", 
  "department_head", 
  "plant_manager", 
  "hr", 
];

export const RoleSelector = ({ role, onChange }: RoleSelectorProps) => {
  const { user: currentUser } = useAuth();

  // Determine roles the current user can assign based on the hierarchy
  const filteredRoles = assignableRoles.filter(r => {
    if (!currentUser) return false;

    if (currentUser.role === 'super_admin' || currentUser.role === 'app_owner') {
      // Super admin can assign any role from the assignable list
      return true;
    }
    if (currentUser.role === 'hr') {
      // HR can assign any assignable role except hr
      return r !== 'hr';
    }
    // Others cannot assign roles via this selector
    return false;
  });

  // Determine if the select should be disabled
  const canAssignRole = currentUser?.role === 'super_admin' || currentUser?.role === 'app_owner' || currentUser?.role === 'hr';

  return (
    <Select 
      value={role} 
      onValueChange={(value: UserRole) => onChange(value)} 
      disabled={!canAssignRole} // Disable if user cannot assign roles
    >
      <SelectTrigger className="w-[220px]">
        <SelectValue placeholder="Select role" />
      </SelectTrigger>
      <SelectContent className="min-w-[220px]">
        {/* Display only the filtered roles */}
        {filteredRoles.map((r) => (
          <SelectItem key={r} value={r}>
            {getRoleLabel(r)}
          </SelectItem>
        ))}
        {/* Add a message if no roles can be assigned? Optional. */}
        {!canAssignRole && filteredRoles.length === 0 && (
          <SelectItem value={role} disabled>
            {getRoleLabel(role)} (Locked)
          </SelectItem>
        )}
      </SelectContent>
    </Select>
  );
};
