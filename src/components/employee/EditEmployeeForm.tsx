import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserRole } from "@/types";
import { useAuth } from "@/contexts/auth"
import logger from '@/lib/logger';

const statuses = [
  'Active',
  'On Leave',
  'Terminated',
  'Suspended'
]

const residencyTypes = [
  'Resident',
  'Non-resident',
  'Contract'
]

const workerTypes = [
  'Full-time',
  'Part-time',
  'Contractor',
  'Temporary'
];

interface Department {
  id: string;
  name: string;
}

interface Shift {
  id: string;
  name: string;
}

interface EditEmployeeFormProps {
  employee: {
    id: string
    name: string
    email: string
    role: UserRole
    department: string
    shift: string
    position: string
    status?: string
    residency?: string
    worker_type?: string
  }
  onSave: (updatedEmployee: {
    id: string
    name: string
    email: string
    role: UserRole
    department: string
    shift: string
    position: string
    status?: string
    residency?: string
    worker_type?: string
  }) => void
  onCancel: () => void
}

// Define roles assignable by highest permission (excluding super_admin/app_owner)
const assignableRoles: UserRole[] = [
  "employee", 
  "department_head", 
  "plant_manager", 
  "hr", 
];

export function EditEmployeeForm({ employee, onSave, onCancel }: EditEmployeeFormProps) {
  const { user: currentUser } = useAuth();
  const [formData, setFormData] = useState({
    name: employee.name,
    email: employee.email,
    position: employee.position,
    department: employee.department,
    shift: employee.shift,
    role: employee.role,
    status: employee.status || "Active",
    residency: employee.residency || "Resident",
    worker_type: employee.worker_type || "Full-time",
  });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoadingShifts, setIsLoadingShifts] = useState(false);

  useEffect(() => {
    const fetchDepartments = async () => {
      setIsLoadingDepartments(true);
      try {
        const { data, error } = await supabase
          .from('departments')
          .select('id, name')
          .eq('is_del', 'N')
          .order('name');
          
        if (error) throw error;
        setDepartments(data || []);
      } catch (error) {
        logger.error('Error fetching departments:', error);
        toast.error('Failed to load departments');
      } finally {
        setIsLoadingDepartments(false);
      }
    };
    fetchDepartments();
  }, []);

  useEffect(() => {
    const fetchShifts = async () => {
      setIsLoadingShifts(true);
      try {
        const { data, error } = await supabase
          .from('shifts')
          .select('id, name')
          .eq('is_del', 'N')
          .order('name');
        
        if (error) throw error;
        setShifts(data || []);
      } catch (error) {
        logger.error('Error fetching shifts:', error);
        toast.error('Failed to load shifts');
      } finally {
        setIsLoadingShifts(false);
      }
    };
    fetchShifts();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    if (name in formData) {
        setFormData({
            ...formData,
            [name]: value
        })
    }
  }

  const handleSelectChange = (name: keyof typeof formData, value: string | UserRole) => {
    if (name === 'role' && typeof value === 'string' && (assignableRoles as string[]).includes(value)) {
      setFormData(prev => ({
        ...prev,
        [name]: value as UserRole
      }));
    } else if (name !== 'role' && typeof value === 'string') {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  }

  const handleSubmit = () => {
    const nameParts = formData.name.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ');

    const updateData = {
      first_name: firstName,
      last_name: lastName,
      position: formData.position,
      department: formData.department,
      shift: formData.shift,
      role: formData.role,
      status: formData.status,
      residency: formData.residency,
      worker_type: formData.worker_type,
    };

    const changedData: Record<string, unknown> = {};
    for (const key in updateData) {
      const typedKey = key as keyof typeof updateData;
      const originalKey = key === 'first_name' || key === 'last_name' ? 'name' : typedKey;
      let originalValue: unknown;

      if (originalKey === 'name') {
         const originalFirstName = employee.name.split(' ')[0];
         const originalLastName = employee.name.split(' ').slice(1).join(' ');
         if (typedKey === 'first_name' && updateData.first_name !== originalFirstName) {
            changedData.first_name = updateData.first_name;
         }
         if (typedKey === 'last_name' && updateData.last_name !== originalLastName) {
             changedData.last_name = updateData.last_name;
         }
      } else if (originalKey in employee) {
          originalValue = employee[originalKey as keyof typeof employee];
          if (updateData[typedKey] !== originalValue) {
             if (typedKey === 'role') {
                changedData.role = updateData.role; 
             } else {
                changedData[typedKey] = updateData[typedKey];
             }
          }
      }
    }

    logger.debug("Submitting changed data", { changedData });
    if (Object.keys(changedData).length > 0) { 
      onSave({
        id: employee.id,
        name: formData.name,
        email: formData.email,
        role: formData.role,
        department: formData.department,
        shift: formData.shift,
        position: formData.position,
        status: formData.status,
        residency: formData.residency,
        worker_type: formData.worker_type,
        ...changedData
      }); 
    } else {
      toast.info("No changes detected.");
      onCancel();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center">
        <Avatar className="h-24 w-24 mb-4">
          <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
        </Avatar>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input 
            id="name" 
            name="name" 
            value={formData.name}
            onChange={handleInputChange} 
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input 
            id="email" 
            name="email" 
            type="email" 
            value={formData.email}
            onChange={handleInputChange} 
            disabled
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="position">Position</Label>
          <Input 
            id="position" 
            name="position" 
            value={formData.position}
            onChange={handleInputChange} 
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Select 
            value={formData.department} 
            onValueChange={(value) => handleSelectChange("department", value)}
            disabled={isLoadingDepartments}
          >
            <SelectTrigger>
              <SelectValue placeholder={isLoadingDepartments ? "Loading..." : "Select department"} />
            </SelectTrigger>
            <SelectContent>
              {departments.map(dept => (
                <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="shift">Shift</Label>
          <Select 
            value={formData.shift} 
            onValueChange={(value) => handleSelectChange("shift", value)}
            disabled={isLoadingShifts}
          >
            <SelectTrigger>
              <SelectValue placeholder={isLoadingShifts ? "Loading..." : "Select shift"} />
            </SelectTrigger>
            <SelectContent>
              {shifts.map(shift => (
                <SelectItem key={shift.id} value={shift.name}>{shift.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select 
            value={formData.status} 
            onValueChange={(value) => handleSelectChange("status", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {statuses.map(status => (
                <SelectItem key={status} value={status}>{status}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="residency">Residency</Label>
          <Select 
            value={formData.residency} 
            onValueChange={(value) => handleSelectChange("residency", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select residency type" />
            </SelectTrigger>
            <SelectContent>
              {residencyTypes.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="worker_type">Worker Type</Label>
          <Select 
            value={formData.worker_type} 
            onValueChange={(value) => handleSelectChange("worker_type", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select worker type" />
            </SelectTrigger>
            <SelectContent>
              {workerTypes.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Select 
            value={formData.role} 
            onValueChange={(value) => handleSelectChange("role", value as UserRole)}
            disabled={!(currentUser?.role === 'super_admin' || currentUser?.role === 'app_owner' || currentUser?.role === 'hr')} 
          >
            <SelectTrigger>
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              {assignableRoles
                .filter(role => {
                  if (!currentUser) return false;
                  if (currentUser.role === 'super_admin' || currentUser.role === 'app_owner') {
                    return true; 
                  }
                  if (currentUser.role === 'hr') {
                    return role !== 'hr';
                  }
                  return false; 
                })
                .map(role => (
                  <SelectItem key={role} value={role}>
                    {role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </SelectItem>
              ))}
              {!(currentUser?.role === 'super_admin' || currentUser?.role === 'app_owner' || currentUser?.role === 'hr') && (
                 <SelectItem value={formData.role} disabled>
                   {formData.role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} (Locked)
                 </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSubmit}>Save Changes</Button>
      </div>
    </div>
  )
}
