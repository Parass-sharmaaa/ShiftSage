
import { UserRole } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getRoleLabel } from "@/lib/utils";

interface RoleSelectorProps {
  role: UserRole;
  onChange: (value: UserRole) => void;
}

export const RoleSelector = ({ role, onChange }: RoleSelectorProps) => {
  return (
    <Select value={role} onValueChange={(value: UserRole) => onChange(value)}>
      <SelectTrigger className="w-[220px]">
        <SelectValue placeholder="Select role" />
      </SelectTrigger>
      <SelectContent className="min-w-[220px]">
        <SelectItem value="employee">Employee</SelectItem>
        <SelectItem value="department_head">Department Head</SelectItem>
        <SelectItem value="plant_manager">Plant Manager</SelectItem>
        <SelectItem value="hr">HR</SelectItem>
        <SelectItem value="super_admin">Super Admin</SelectItem>
        <SelectItem value="app_owner">App Owner</SelectItem>
      </SelectContent>
    </Select>
  );
};
