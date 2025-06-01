import { useState, useEffect, useRef } from "react";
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
import {   Select,   SelectContent,   SelectItem,   SelectTrigger,   SelectValue } from "@/components/ui/select";import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/auth"
import logger from '@/lib/logger';
import { Employee as ImportedEmployeeType } from "@/pages/employee/hooks/useEmployeeManagement"; // Import the correct Employee type

// Define standard residency types
const residencyTypes = [
  'Resident',
  'Non-resident',
  'Contract'
];

// Define assignable roles, excluding super_admin and app_owner
// const assignableRoles: UserRole[] = [
//   'department_head',
//   'plant_manager',
//   'hr',
//   'employee'
// ];

// This local Employee interface is for the dialog's internal state management (e.g. for multi-department selection)
interface DialogEmployeeState {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  shift: string;
  status: string;
  residency: string;
  worker_type: string;
}

interface Department {
  id: string;
  name: string;
  company_id: string;
}

interface AddEmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // onAddEmployee now uses Omit<ImportedEmployeeType, 'id'> which expects department: string
  onAddEmployee: (employee: Omit<ImportedEmployeeType, 'id'>) => void; 
}

export const AddEmployeeDialog = ({
  open,
  onOpenChange,
  onAddEmployee
}: AddEmployeeDialogProps) => {
  const { user } = useAuth();
  // Internal state still uses DialogEmployeeState with department: string[]
  const [newEmployee, setNewEmployee] = useState<Omit<DialogEmployeeState, 'id'>>({
    name: '',
    email: '',
    department: '',
    shift: 'Morning',
    position: '',
    status: 'Active',
    residency: 'Resident',
    worker_type: 'Full-time'
  });
  
  const [acceptedDomains, setAcceptedDomains] = useState<string[]>([]);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [shifts, setShifts] = useState<string[]>([]);
  const [isLoadingShifts, setIsLoadingShifts] = useState(false);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  
  // Refs to store timeout IDs for cleanup
  const departmentsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const shiftsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Fetch company ID for the current user
  useEffect(() => {
    if (!open) return;
    
    const fetchCompanyId = async () => {
      try {
        // If user has companyId field, use that
        if (user?.companyId) {
          setCompanyId(user.companyId);
          return;
        }
        
        // Otherwise try to get first company from database
        const { data, error } = await supabase
          .from('companies')
          .select('id')
          .limit(1);
          
        if (error) {
          logger.error('Error fetching company ID:', { error });
          return;
        }
        
        if (data && data.length > 0) {
          setCompanyId(data[0].id);
        }
      } catch (error) {
        logger.error('Error in fetchCompanyId:', error);
      }
    };
    
    fetchCompanyId();
  }, [user, open]);
  
  // Fetch departments based on company ID
  useEffect(() => {
    if (!companyId || !open) return;
    
    // Clear any existing timeout
    if (departmentsTimeoutRef.current) {
      clearTimeout(departmentsTimeoutRef.current);
      departmentsTimeoutRef.current = null;
    }
    
    const fetchDepartments = async () => {
      setIsLoadingDepartments(true);
      
      // Set a timeout to reset loading state after 10 seconds in case of network issues
      departmentsTimeoutRef.current = setTimeout(() => {
        if (isLoadingDepartments) {
          setIsLoadingDepartments(false);
          toast.error('Department loading timed out. Please try again.');
          logger.error('Department loading timed out');
        }
      }, 10000);
      
      try {
        logger.debug('Fetching departments for company ID', { companyId });
        const { data, error } = await supabase
          .from('departments')
          .select('id, name, company_id')
          .eq('company_id', companyId)
          .eq('is_del', 'N');
          
        if (error) {
          throw error;
        }
        
        setDepartments(data || []);
        logger.debug('Fetched departments', { count: data?.length || 0 });
        
        // Set default department if available
        if (data && data.length > 0) {
          setNewEmployee(prev => ({
            ...prev, 
            department: data[0].name // Set to the first department name (string)
          }));
        }
      } catch (error) {
        logger.error('Error fetching departments:', error);
        toast.error('Failed to load departments');
      } finally {
        // Clear the timeout since we're done (success or error)
        if (departmentsTimeoutRef.current) {
          clearTimeout(departmentsTimeoutRef.current);
          departmentsTimeoutRef.current = null;
        }
        setIsLoadingDepartments(false);
      }
    };
    
    fetchDepartments();
    
    // Cleanup timeout when component unmounts or dependencies change
    return () => {
      if (departmentsTimeoutRef.current) {
        clearTimeout(departmentsTimeoutRef.current);
        departmentsTimeoutRef.current = null;
      }
    };
  }, [companyId, open]);
  
  // Fetch shifts
  useEffect(() => {
    if (!open) return;
    
    // Clear any existing timeout
    if (shiftsTimeoutRef.current) {
      clearTimeout(shiftsTimeoutRef.current);
      shiftsTimeoutRef.current = null;
    }
    
    const fetchShifts = async () => {
      setIsLoadingShifts(true);
      
      // Set a timeout to reset loading state after 10 seconds in case of network issues
      shiftsTimeoutRef.current = setTimeout(() => {
        if (isLoadingShifts) {
          setIsLoadingShifts(false);
          toast.error('Shifts loading timed out. Please try again.');
          logger.error('Shifts loading timed out');
        }
      }, 10000);
      
      try {
        const { data, error } = await supabase
          .from('shifts')
          .select('id, name')
          .eq('is_del', 'N')
          .order('name');
          
        if (error) {
          throw error;
        }
        
        if (data && data.length > 0) {
          const shiftNames = data.map(shift => shift.name);
          setShifts(shiftNames);
          // Set default shift if available
          setNewEmployee(prev => ({
            ...prev,
            shift: shiftNames[0]
          }));
        }
      } catch (error) {
        logger.error('Error fetching shifts:', error);
        toast.error('Failed to load shifts');
      } finally {
        // Clear the timeout since we're done (success or error)
        if (shiftsTimeoutRef.current) {
          clearTimeout(shiftsTimeoutRef.current);
          shiftsTimeoutRef.current = null;
        }
        setIsLoadingShifts(false);
      }
    };
    
    fetchShifts();
    
    // Cleanup timeout when component unmounts or dependencies change
    return () => {
      if (shiftsTimeoutRef.current) {
        clearTimeout(shiftsTimeoutRef.current);
        shiftsTimeoutRef.current = null;
      }
    };
  }, [open]);
  
  // Reset form when dialog opens/closes
  useEffect(() => {
    if (!open) return;
    
    let initialDepartment = '';
    if (departments.length > 0 && departments[0] && typeof departments[0].name === 'string') {
      initialDepartment = departments[0].name;
    }

    let initialShift = 'Morning';
    if (shifts.length > 0 && typeof shifts[0] === 'string') {
      initialShift = shifts[0];
    }

    setNewEmployee({
      name: '',
      email: '',
      department: initialDepartment, 
      shift: initialShift,
      position: '',
      status: 'Active',
      residency: 'Resident',
      worker_type: 'Full-time'
    });
    
    setEmailError(null);
    setIsSubmitting(false);
    
    // Fetch company domains when dialog opens
    async function fetchCompanyDomains() {
      const { data, error } = await supabase
        .from('companies')
        .select('domains')
        .limit(1);
        
      if (!error && data && data.length > 0) {
        setAcceptedDomains(data[0].domains || []);
      }
    }
    
    fetchCompanyDomains();
  }, [open, departments, shifts]);
  
  const validateEmail = (email: string): boolean => {
    if (!email) return false;
    
    // If no domains are configured, allow any email
    if (!acceptedDomains.length) return true;
    
    const emailDomain = email.split('@')[1];
    if (!emailDomain) {
      setEmailError("Please enter a valid email address");
      return false;
    }
    
    const isDomainAccepted = acceptedDomains.some(domain => 
      emailDomain.toLowerCase() === domain.toLowerCase()
    );
    
    if (!isDomainAccepted) {
      setEmailError(`Email domain must be one of: ${acceptedDomains.join(', ')}`);
      return false;
    }
    
    setEmailError(null);
    return true;
  };

  const createNewEmployee = async () => {
    try {
      // Check if required fields are filled (Position is no longer required)
      if (!newEmployee.name.trim() || !newEmployee.email.trim()) {
        toast.error("Please fill all required fields (Full Name, Email)");
        return;
      }
      
      // Validate email domain
      if (!validateEmail(newEmployee.email)) {
        return;
      }
      
      setIsSubmitting(true);
      
      // Construct the payload conforming to Omit<ImportedEmployeeType, 'id'>
      const employeePayload: Omit<ImportedEmployeeType, 'id'> = {
        name: newEmployee.name,
        email: newEmployee.email,
        role: 'employee',
        department: newEmployee.department,
        position: newEmployee.position,
        shift: newEmployee.shift,
        status: newEmployee.status,
        residency: newEmployee.residency,
        worker_type: newEmployee.worker_type,
      };
      
      onAddEmployee(employeePayload);
      
    } catch (error) {
      logger.error("Error in createNewEmployee:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Employee</DialogTitle>
          <DialogDescription>
            Create a new employee account with the appropriate department.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={e => {
            e.preventDefault();
            createNewEmployee();
          }}
          className="grid gap-4 pt-4"
        >
          <div className="grid gap-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input 
              id="name" 
              value={newEmployee.name}
              onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
              placeholder="Enter full name"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="email">Email *</Label>
            <Input 
              id="email" 
              type="email"
              value={newEmployee.email}
              onChange={(e) => {
                setNewEmployee({...newEmployee, email: e.target.value});
                if (e.target.value) validateEmail(e.target.value);
              }}
              placeholder="Enter email address"
              className={emailError ? "border-red-500" : ""}
            />
            {emailError && (
              <Alert variant="destructive" className="py-2 mt-1">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {emailError}
                </AlertDescription>
              </Alert>
            )}
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="role">Role</Label>
            <Input 
              id="role"
              value="Employee"
              readOnly
              className="bg-muted"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="worker_type">Worker Type</Label>
            <Select 
              value={newEmployee.worker_type}
              onValueChange={(value: string) => setNewEmployee({...newEmployee, worker_type: value})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select worker type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Full-time">Full-time</SelectItem>
                <SelectItem value="Part-time">Part-time</SelectItem>
                <SelectItem value="Contractor">Contractor</SelectItem>
                <SelectItem value="Temporary">Temporary</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* Department Select Dropdown */}
          <div className="grid gap-2">
            <Label htmlFor="department">Department</Label>
            <Select
              value={newEmployee.department}
              onValueChange={(value: string) => setNewEmployee({ ...newEmployee, department: value })}
              disabled={isLoadingDepartments || (departments.length === 0 && !isLoadingDepartments)}
            >
              <SelectTrigger id="department">
                <SelectValue placeholder={
                  isLoadingDepartments 
                    ? "Loading departments..." 
                    : (departments.length === 0 ? "No departments available" : "Select department")
                } />
              </SelectTrigger>
              <SelectContent>
                {isLoadingDepartments ? (
                  <SelectItem value="loading" disabled>Loading...</SelectItem>
                ) : departments.length === 0 ? (
                  <SelectItem value="no-departments" disabled>No departments available</SelectItem>
                ) : (
                  departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.name}>
                      {dept.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="position">Position</Label>
            <Input 
              id="position"
              value={newEmployee.position}
              onChange={(e) => setNewEmployee({...newEmployee, position: e.target.value})}
              placeholder="Enter position"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="shift">Shift</Label>
            <Select 
              value={newEmployee.shift}
              onValueChange={(value: string) => setNewEmployee({...newEmployee, shift: value})}
              disabled={isLoadingShifts}
            >
              <SelectTrigger>
                <SelectValue placeholder={isLoadingShifts ? "Loading shifts..." : "Select shift"} />
              </SelectTrigger>
              <SelectContent>
                {shifts.map(shift => (
                  <SelectItem key={shift} value={shift}>{shift}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="residency">Residency</Label>
            <Select 
              value={newEmployee.residency}
              onValueChange={(value: string) => setNewEmployee({...newEmployee, residency: value})}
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
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Employee"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
