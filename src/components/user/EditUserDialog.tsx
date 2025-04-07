
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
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
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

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

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onUserChange: (user: User) => void;
  onSave: () => void;
}

export const EditUserDialog = ({
  open,
  onOpenChange,
  user,
  onUserChange,
  onSave
}: EditUserDialogProps) => {
  const [dbDepartments, setDbDepartments] = useState<string[]>([]);
  const [dbShifts, setDbShifts] = useState<string[]>([]);
  const [dbStatuses, setDbStatuses] = useState<string[]>([]);
  const [dbResidencyOptions, setDbResidencyOptions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch departments
      const { data: departmentsData, error: deptsError } = await supabase
        .from('departments')
        .select('name')
        .order('name');

      if (deptsError) {
        console.error("Error fetching departments:", deptsError);
      } else if (departmentsData && departmentsData.length > 0) {
        const deptNames = departmentsData.map(d => d.name);
        setDbDepartments(deptNames);
      }

      // Fetch shifts
      const { data: shiftsData, error: shiftsError } = await supabase
        .from('shifts')
        .select('name')
        .order('name');

      if (shiftsError) {
        console.error("Error fetching shifts:", shiftsError);
      } else if (shiftsData && shiftsData.length > 0) {
        const shiftNames = shiftsData.map(s => s.name);
        setDbShifts(shiftNames);
      }
      
      // Fetch status values from actual employee records
      const { data: statusData, error: statusError } = await supabase
        .from('employees')
        .select('status')
        .not('status', 'is', null)
        .order('status');
      
      if (statusError) {
        console.error("Error fetching statuses:", statusError);
      } else if (statusData && statusData.length > 0) {
        // Extract unique statuses
        const uniqueStatuses = [...new Set(statusData.map(item => item.status))];
        setDbStatuses(uniqueStatuses.length > 0 ? uniqueStatuses : ['Active', 'Inactive', 'On Leave', 'Terminated', 'Suspended']);
      } else {
        setDbStatuses(['Active', 'Inactive', 'On Leave', 'Terminated', 'Suspended']);
      }
      
      // Fetch residency values from actual employee records
      const { data: residencyData, error: residencyError } = await supabase
        .from('employees')
        .select('residency')
        .not('residency', 'is', null)
        .order('residency');
      
      if (residencyError) {
        console.error("Error fetching residency options:", residencyError);
      } else if (residencyData && residencyData.length > 0) {
        // Extract unique residency options
        const uniqueResidency = [...new Set(residencyData.map(item => item.residency))];
        setDbResidencyOptions(uniqueResidency.length > 0 ? uniqueResidency : ['Resident', 'Non-resident']);
      } else {
        setDbResidencyOptions(['Resident', 'Non-resident']);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>
            Update user information and settings
          </DialogDescription>
        </DialogHeader>
        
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
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
