
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { UserRole } from "@/types";

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  shift: string;
  status: string;
  residency: string;
}

interface UserFormProps {
  user: User;
  onUserChange: (user: User) => void;
  dbDepartments: string[];
  dbShifts: string[];
  dbStatuses: string[];
  dbResidencyOptions: string[];
}

export const UserForm = ({
  user,
  onUserChange,
  dbDepartments,
  dbShifts,
  dbStatuses,
  dbResidencyOptions
}: UserFormProps) => {
  return (
    <div className="grid gap-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="edit-name">Full Name</Label>
        <Input 
          id="edit-name" 
          value={user.name}
          onChange={(e) => onUserChange({...user, name: e.target.value})}
        />
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="edit-email">Email</Label>
        <Input 
          id="edit-email" 
          type="email"
          value={user.email}
          onChange={(e) => onUserChange({...user, email: e.target.value})}
        />
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="edit-role">Role</Label>
        <Select 
          value={user.role} 
          onValueChange={(value: UserRole) => onUserChange({...user, role: value})}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="department_head">Department Head</SelectItem>
            <SelectItem value="plant_manager">Plant Manager</SelectItem>
            <SelectItem value="hr">HR</SelectItem>
            <SelectItem value="super_admin">Super Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="edit-department">Department</Label>
        <Select 
          value={user.department} 
          onValueChange={(value) => onUserChange({...user, department: value})}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent>
            {dbDepartments.map(dept => (
              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="edit-shift">Shift</Label>
        <Select 
          value={user.shift} 
          onValueChange={(value) => onUserChange({...user, shift: value})}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select shift" />
          </SelectTrigger>
          <SelectContent>
            {dbShifts.map(shift => (
              <SelectItem key={shift} value={shift}>{shift}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="edit-status">Status</Label>
        <Select 
          value={user.status} 
          onValueChange={(value) => onUserChange({...user, status: value})}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            {dbStatuses.map(status => (
              <SelectItem key={status} value={status}>{status}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="edit-residency">Residency</Label>
        <Select 
          value={user.residency} 
          onValueChange={(value) => onUserChange({...user, residency: value})}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select residency" />
          </SelectTrigger>
          <SelectContent>
            {dbResidencyOptions.map(option => (
              <SelectItem key={option} value={option}>{option}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="edit-position">Position</Label>
        <Input 
          id="edit-position" 
          value={user.position}
          onChange={(e) => onUserChange({...user, position: e.target.value})}
        />
      </div>
    </div>
  );
};
