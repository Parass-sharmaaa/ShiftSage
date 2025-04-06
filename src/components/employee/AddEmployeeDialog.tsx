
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
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useEffect } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

interface Employee {
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  shift: string;
  status?: string;
  residency?: string;
  password?: string;
}

interface AddEmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddEmployee: (employee: Employee) => void;
}

export const AddEmployeeDialog = ({
  open,
  onOpenChange,
  onAddEmployee
}: AddEmployeeDialogProps) => {
  const [departments, setDepartments] = useState<string[]>([]);
  const [shifts, setShifts] = useState<string[]>([]);
  const [isLoadingMetadata, setIsLoadingMetadata] = useState(true);
  const [acceptedDomains, setAcceptedDomains] = useState<string[]>([]);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [newEmployee, setNewEmployee] = useState<Employee>({
    name: '',
    email: '',
    role: 'employee' as UserRole,
    department: '',
    shift: '',
    position: '',
    password: ''
  });

  // Fetch departments and shifts from Supabase
  useEffect(() => {
    async function fetchMetadata() {
      try {
        setIsLoadingMetadata(true);
        
        // Fetch departments (unique values from employees table)
        const { data: deptData, error: deptError } = await supabase
          .from('employees')
          .select('department')
          .not('department', 'is', null);
        
        if (!deptError && deptData) {
          const uniqueDepartments = [...new Set(deptData.map(item => item.department))].filter(Boolean);
          setDepartments(uniqueDepartments.length > 0 ? uniqueDepartments : ['Production', 'Operations', 'HR']);
          
          // Set default department if we have one
          if (uniqueDepartments.length > 0 && !newEmployee.department) {
            setNewEmployee(prev => ({...prev, department: uniqueDepartments[0]}));
          }
        }
        
        // Fetch shifts from shifts table
        const { data: shiftsData, error: shiftsError } = await supabase
          .from('shifts')
          .select('name');
        
        if (!shiftsError && shiftsData) {
          const shiftNames = shiftsData.map(item => item.name);
          setShifts(shiftNames.length > 0 ? shiftNames : ['Morning', 'Evening', 'Night']);
          
          // Set default shift if we have one
          if (shiftNames.length > 0 && !newEmployee.shift) {
            setNewEmployee(prev => ({...prev, shift: shiftNames[0]}));
          }
        }
        
        // Fetch company accepted domains
        const { data: companyData, error: companyError } = await supabase
          .from('companies')
          .select('domains')
          .limit(1);
          
        if (!companyError && companyData && companyData.length > 0) {
          setAcceptedDomains(companyData[0].domains || []);
        }
      } catch (error) {
        console.error("Error fetching metadata:", error);
      } finally {
        setIsLoadingMetadata(false);
      }
    }
    
    if (open) {
      fetchMetadata();
    }
  }, [open]);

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
    // Check if required fields are filled
    if (!newEmployee.name.trim() || !newEmployee.email.trim() || !newEmployee.position.trim()) {
      toast.error("Please fill all required fields");
      return;
    }
    
    // Validate email domain
    if (!validateEmail(newEmployee.email)) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Call the parent component's onAddEmployee function
      await onAddEmployee(newEmployee);
      
      // Reset form
      setNewEmployee({
        name: '',
        email: '',
        role: 'employee',
        department: departments[0] || 'Production',
        shift: shifts[0] || 'Morning',
        position: '',
        password: ''
      });
      
      setEmailError(null);
    } catch (error) {
      console.error("Error in createNewEmployee:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>Add New Employee</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Employee</DialogTitle>
          <DialogDescription>
            Create a new employee account with the appropriate role and department.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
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
            {acceptedDomains.length > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                Accepted domains: {acceptedDomains.join(', ')}
              </p>
            )}
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              type="password"
              value={newEmployee.password || ''}
              onChange={(e) => setNewEmployee({...newEmployee, password: e.target.value})}
              placeholder="Create password for employee"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Optional. Creates a user account that will require email verification.
            </p>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="role">Role</Label>
            <Select 
              value={newEmployee.role} 
              onValueChange={(value: UserRole) => setNewEmployee({...newEmployee, role: value})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">Employee</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="hr">HR</SelectItem>
                <SelectItem value="senior_management">Senior Management</SelectItem>
                <SelectItem value="administrator">Administrator</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="department">Department</Label>
            <Select 
              value={newEmployee.department} 
              onValueChange={(value: string) => setNewEmployee({...newEmployee, department: value})}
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
              value={newEmployee.shift} 
              onValueChange={(value: string) => setNewEmployee({...newEmployee, shift: value})}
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
              value={newEmployee.position}
              onChange={(e) => setNewEmployee({...newEmployee, position: e.target.value})}
              placeholder="Enter position"
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button 
            onClick={createNewEmployee} 
            disabled={isLoadingMetadata || isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create Employee'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
