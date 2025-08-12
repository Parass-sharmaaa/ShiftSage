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
import logger from '@/lib/logger';
import { useAuth } from "@/contexts/auth";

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
    department: string
    shift: string
    position: string
    status?: string
    residency?: string
    worker_type?: string
  }) => void
  onCancel: () => void
}

export function EditEmployeeForm({ employee, onSave, onCancel }: EditEmployeeFormProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: employee.name,
    email: employee.email,
    position: employee.position,
    department: employee.department,
    shift: employee.shift,
    status: employee.status || "Active",
    residency: employee.residency || "Resident",
    worker_type: employee.worker_type || "Full-time",
  });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoadingShifts, setIsLoadingShifts] = useState(false);

  // Re-initialize form data when employee prop changes
  useEffect(() => {
    setFormData({
      name: employee.name,
      email: employee.email,
      position: employee.position,
      department: employee.department,
      shift: employee.shift,
      status: employee.status || "Active",
      residency: employee.residency || "Resident",
      worker_type: employee.worker_type || "Full-time",
    });
  }, [employee]);

  useEffect(() => {
    const fetchDepartments = async () => {
      if (!user?.companyId) {
        logger.info('No company ID available, skipping department fetch');
        return;
      }
      
      setIsLoadingDepartments(true);
      try {
        const { data, error } = await supabase
          .from('departments')
          .select('id, name')
          .eq('company_id', user?.companyId) // Filter by company_id
          .order('name');
          
        if (error) throw error;
        const fetchedDepartments = data || [];
        setDepartments(fetchedDepartments);
        // If employee.department is an ID, find the corresponding name
        const currentDept = fetchedDepartments.find(d => d.id === employee.department || d.name === employee.department);
        if (currentDept) {
          setFormData(prev => ({ ...prev, department: currentDept.name }));
        } else if (employee.department && !fetchedDepartments.some(d => d.name === employee.department)) {
          // If employee.department is a name not in the list, or an ID not found, keep it as is or default.
          // For now, if it's not found but exists, we assume it's a name we want to preserve if it's not an ID.
          // If it was an ID and not found, it will remain the ID, and select will show placeholder.
           setFormData(prev => ({ ...prev, department: employee.department }));
        } else {
          setFormData(prev => ({ ...prev, department: "" })); // Default to empty if not found
        }
      } catch (error) {
        logger.error('Error fetching departments:', error);
        toast.error('Failed to load departments');
      } finally {
        setIsLoadingDepartments(false);
      }
    };
    fetchDepartments();
  }, [employee.department, user?.companyId]); // Rerun if employee.department (the ID/initial name) changes or company_id changes

  useEffect(() => {
    const fetchShifts = async () => {
      if (!user?.companyId) {
        logger.info('No company ID available, skipping shifts fetch');
        return;
      }
      
      setIsLoadingShifts(true);
      try {
        const { data, error } = await supabase
          .from('shifts')
          .select('id, name')
          .eq('is_del', false) // Only fetch non-deleted shifts
          .eq('company_id', user?.companyId) // Filter by company_id
          .order('name');
        
        if (error) throw error;
        const fetchedShifts = data || [];
        setShifts(fetchedShifts);
        // If employee.shift is an ID, find the corresponding name
        const currentShift = fetchedShifts.find(s => s.id === employee.shift || s.name === employee.shift);
        if (currentShift) {
          setFormData(prev => ({ ...prev, shift: currentShift.name }));
        } else if (employee.shift && !fetchedShifts.some(s => s.name === employee.shift)) {
          // If employee.shift is a name not in the list, or an ID not found, keep it.
          setFormData(prev => ({ ...prev, shift: employee.shift }));
        } else {
          setFormData(prev => ({ ...prev, shift: "" })); // Default to empty if not found
        }
      } catch (error) {
        logger.error('Error fetching shifts:', error);
        toast.error('Failed to load shifts');
      } finally {
        setIsLoadingShifts(false);
      }
    };
    fetchShifts();
  }, [employee.shift, user?.companyId]); // Rerun if employee.shift (the ID/initial name) changes or company_id changes

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    if (name in formData) {
        setFormData({
            ...formData,
            [name]: value
        })
    }
  }

  const handleSelectChange = (name: keyof Omit<typeof formData, 'role'>, value: string) => {
    if (typeof value === 'string') {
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

    // Find department and shift IDs corresponding to the names in formData
    const departmentObj = departments.find(d => d.name === formData.department);
    const shiftObj = shifts.find(s => s.name === formData.shift);

    const departmentValueToSend = departmentObj ? departmentObj.id : formData.department; // Fallback to formData.department if no match (could be an ID already or a new name)
    const shiftValueToSend = shiftObj ? shiftObj.id : formData.shift; // Fallback to formData.shift

    const updateData = {
      first_name: firstName,
      last_name: lastName,
      position: formData.position,
      department: departmentValueToSend,
      shift: shiftValueToSend,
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
      } else if (originalKey === 'department' || originalKey === 'shift') {
        // Compare with the original ID or name from the employee prop for department/shift
        const originalValueForCompare = employee[originalKey as 'department' | 'shift'];
        if (updateData[typedKey] !== originalValueForCompare) {
            // If the value to send (ID or name) is different from the original employee prop value (ID or name)
            // And also ensure if original was an ID, and new is a name, it's a true change
            // Or if original was name, and new is an ID, it's a true change.
            // This complex comparison might be simplified if we consistently know if employee prop has ID or name.
            // For now, a direct comparison: if the value being sent is different from original, consider it a change.
            changedData[typedKey] = updateData[typedKey];
        }
      } else if (originalKey in employee) {
          originalValue = employee[originalKey as keyof typeof employee];
          if (updateData[typedKey] !== originalValue) {
             changedData[typedKey] = updateData[typedKey];
          }
      }
    }

    logger.debug("Submitting changed data", { changedData });
    if (Object.keys(changedData).length > 0) { 
      onSave({
        id: employee.id,
        name: formData.name,
        email: formData.email,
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
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="name">Full Name</Label>
          <Input 
            id="name" 
            name="name" 
            value={formData.name}
            onChange={handleInputChange}
            className="text-base"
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
            className="text-base"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="position">Position</Label>
          <Input 
            id="position" 
            name="position" 
            value={formData.position}
            onChange={handleInputChange}
            className="text-base" 
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Select 
            value={formData.department} 
            onValueChange={(value) => handleSelectChange("department", value)}
            disabled={isLoadingDepartments}
          >
            <SelectTrigger className="text-base">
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
            <SelectTrigger className="text-base">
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
            <SelectTrigger className="text-base">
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
            <SelectTrigger className="text-base">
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
            <SelectTrigger className="text-base">
              <SelectValue placeholder="Select worker type" />
            </SelectTrigger>
            <SelectContent>
              {workerTypes.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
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
