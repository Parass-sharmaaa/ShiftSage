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
import { AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/auth"
import logger from '@/lib/logger';
import { Employee as ImportedEmployeeType } from "@/pages/employee/hooks/useEmployeeManagement"; // Import the correct Employee type

// Custom hook for handling loading timeouts
const useLoadingTimeout = (initialState = false, timeoutDuration = 20000) => { // Increased to 20 seconds
  const [isLoading, setIsLoading] = useState(initialState);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isLoadingRef = useRef(initialState);
  
  // Update ref when state changes
  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);
  
  const startLoading = (errorMessage: string) => {
    setIsLoading(true);
    
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Use regular setTimeout to avoid requestIdleCallback issues
    timeoutRef.current = setTimeout(() => {
      if (isLoadingRef.current) {
        setIsLoading(false);
        // Only show timeout error if we're still in a loading state
        logger.error('Loading timeout occurred:', { errorMessage });
        toast.error(errorMessage, {
          description: "This might be due to network issues. Please try again."
        });
      }
    }, timeoutDuration);
  };
  
  const stopLoading = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsLoading(false);
  };
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  
  return { isLoading, startLoading, stopLoading };
};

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
  const [shifts, setShifts] = useState<string[]>(['Morning', 'Evening', 'Night']);
  const [hasInitialized, setHasInitialized] = useState(false);
  
  // Use custom hooks for loading states
  const { 
    isLoading: isLoadingDepartments, 
    startLoading: startLoadingDepartments, 
    stopLoading: stopLoadingDepartments 
  } = useLoadingTimeout();
  
  const { 
    isLoading: isLoadingShifts, 
    startLoading: startLoadingShifts, 
    stopLoading: stopLoadingShifts 
  } = useLoadingTimeout();
  
  // Reset form when dialog opens
  useEffect(() => {
    if (!open) return;
    
    if (!hasInitialized) {
      // Only set initial state once when dialog opens
      setNewEmployee({
        name: '',
        email: '',
        department: '',
        shift: 'Morning',
        position: '',
        status: 'Active',
        residency: 'Resident',
        worker_type: 'Full-time'
      });
      
      setEmailError(null);
      setIsSubmitting(false);
      setHasInitialized(true);
    }
  }, [open, hasInitialized]);
  
  // Reset initialization flag when dialog closes and clear data
  useEffect(() => {
    if (!open) {
      setHasInitialized(false);
      // Clear loading states to prevent unnecessary timeout notifications
      stopLoadingDepartments();
      stopLoadingShifts();
      // Reset form data
      setEmailError(null);
      setIsSubmitting(false);
    }
  }, [open, stopLoadingDepartments, stopLoadingShifts]);
  
  // Fetch company ID for the current user
  useEffect(() => {
    if (!open || companyId) return;
    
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
  }, [user, open, companyId]);
  
  // Fetch departments based on company ID
  useEffect(() => {
    if (!companyId || !open) return;
    
    // Only fetch if we don't have departments or dialog was just opened
    if (departments.length > 0) return;
    
    const fetchDepartments = async () => {
      try {
        logger.debug('Fetching departments for company ID', { companyId });
        
        // Start loading with timeout
        startLoadingDepartments('Department loading is taking longer than expected. Please check your connection and try again.');
        
        const { data, error } = await supabase
          .from('departments')
          .select('id, name, company_id')
          .eq('company_id', companyId)
          .order('name'); // Add ordering for consistent results
          
        if (error) {
          logger.error('Department fetch error:', { message: error.message, code: error.code });
          throw new Error(`Failed to fetch departments: ${error.message}`);
        }
        
        const departmentData = data || [];
        setDepartments(departmentData);
        logger.debug('Fetched departments successfully', { count: departmentData.length });
        
        // Set default department if available and not already set
        if (departmentData.length > 0 && !newEmployee.department) {
          setNewEmployee(prev => ({
            ...prev, 
            department: departmentData[0].name
          }));
        }
        
      } catch (error) {
        logger.error('Error fetching departments:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        toast.error(`Failed to load departments: ${errorMessage}`, {
          description: "Please try refreshing the dialog or check your network connection."
        });
      } finally {
        stopLoadingDepartments();
      }
    };
    
    fetchDepartments();
  }, [companyId, open, startLoadingDepartments, stopLoadingDepartments, departments.length, newEmployee.department]);
  
  // Fetch shifts
  useEffect(() => {
    if (!open || shifts.length > 0) return;
    
    const fetchShifts = async () => {
      startLoadingShifts('Shifts loading timed out. Please try again.');
      
      try {
        const { data, error } = await supabase
          .from('shifts')
          .select('id, name')
          .eq('is_del', false) // Only fetch non-deleted shifts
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
        stopLoadingShifts();
      }
    };
    
    fetchShifts();
  }, [open, startLoadingShifts, stopLoadingShifts, shifts.length]);
  
  // Fetch company domains (separate effect to avoid dependencies on other async operations)
  useEffect(() => {
    if (!open || acceptedDomains.length > 0) return;
    
    async function fetchCompanyDomains() {
      try {
        const { data, error } = await supabase
          .from('companies')
          .select('domains')
          .limit(1);
          
        if (!error && data && data.length > 0) {
          setAcceptedDomains(data[0].domains || []);
        }
      } catch (error) {
        logger.error('Error fetching company domains:', error);
      }
    }
    
    fetchCompanyDomains();
  }, [open, acceptedDomains.length]);
  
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

  // Handle form input changes with stable functions
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewEmployee(prev => ({ ...prev, name: e.target.value }));
  };
  
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setNewEmployee(prev => ({ ...prev, email }));
    if (email) validateEmail(email);
  };
  
  const handlePositionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewEmployee(prev => ({ ...prev, position: e.target.value }));
  };
  
  const handleWorkerTypeChange = (value: string) => {
    setNewEmployee(prev => ({ ...prev, worker_type: value }));
  };
  
  const handleDepartmentChange = (value: string) => {
    setNewEmployee(prev => ({ ...prev, department: value }));
  };
  
  const handleShiftChange = (value: string) => {
    setNewEmployee(prev => ({ ...prev, shift: value }));
  };
  
  const handleResidencyChange = (value: string) => {
    setNewEmployee(prev => ({ ...prev, residency: value }));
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
              onChange={handleNameChange}
              placeholder="Enter full name"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="email">Email *</Label>
            <Input 
              id="email" 
              type="email"
              value={newEmployee.email}
              onChange={handleEmailChange}
              placeholder="Enter email address"
              className={emailError ? "border-red-500" : ""}
            />
            {emailError && (
              <div className="flex items-start gap-2 text-destructive text-xs mt-1 p-2 rounded border border-destructive/50">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{emailError}</span>
              </div>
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
              onValueChange={handleWorkerTypeChange}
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
              onValueChange={handleDepartmentChange}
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
              onChange={handlePositionChange}
              placeholder="Enter position"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="shift">Shift</Label>
            <Select 
              value={newEmployee.shift}
              onValueChange={handleShiftChange}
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
              onValueChange={handleResidencyChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select residency" />
              </SelectTrigger>
              <SelectContent>
                {residencyTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="status">Status</Label>
            <Input
              id="status"
              value="Active"
              readOnly
              className="bg-muted"
            />
          </div>
          
          <DialogFooter className="pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={isSubmitting || isLoadingDepartments || isLoadingShifts}
            >
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</> : "Create Employee"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
