
import { useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { UserRole } from "@/types";
import { departments, shifts } from "@/data/mockData";
import { toast } from "sonner";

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

interface AddUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddUser: (user: Omit<User, 'id' | 'status' | 'residency'>) => void;
}

export const AddUserDialog = ({
  open,
  onOpenChange,
  onAddUser
}: AddUserDialogProps) => {
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'department_head' as UserRole,
    department: 'Production',
    shift: 'Morning',
    position: ''
  });

  const createNewUser = () => {
    // Check if required fields are filled
    if (!newUser.name.trim() || !newUser.email.trim() || !newUser.position.trim()) {
      toast.error("Please fill all required fields");
      return;
    }
    
    onAddUser(newUser);
    
    // Reset form
    setNewUser({
      name: '',
      email: '',
      role: 'department_head',
      department: 'Production',
      shift: 'Morning',
      position: ''
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>Add New User</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
          <DialogDescription>
            Create a new user account with the appropriate role and department.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input 
              id="name" 
              value={newUser.name}
              onChange={(e) => setNewUser({...newUser, name: e.target.value})}
              placeholder="Enter full name"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="email">Email *</Label>
            <Input 
              id="email" 
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({...newUser, email: e.target.value})}
              placeholder="Enter email address"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="role">Role</Label>
            <Select 
              value={newUser.role} 
              onValueChange={(value: UserRole) => setNewUser({...newUser, role: value})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="department_head">Department Head</SelectItem>
                <SelectItem value="plant_manager">Plant Manager</SelectItem>
                <SelectItem value="senior_management">Senior Management</SelectItem>
                <SelectItem value="hr">HR</SelectItem>
                <SelectItem value="vp">VP</SelectItem>
                <SelectItem value="administrator">Administrator</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="department">Department</Label>
            <Select 
              value={newUser.department} 
              onValueChange={(value: string) => setNewUser({...newUser, department: value})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="shift">Shift</Label>
            <Select 
              value={newUser.shift} 
              onValueChange={(value: string) => setNewUser({...newUser, shift: value})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select shift" />
              </SelectTrigger>
              <SelectContent>
                {shifts.map(shift => (
                  <SelectItem key={shift} value={shift}>{shift}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="position">Position *</Label>
            <Input 
              id="position" 
              value={newUser.position}
              onChange={(e) => setNewUser({...newUser, position: e.target.value})}
              placeholder="Enter position"
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={createNewUser}>Create User</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
