import { useState, useEffect } from "react";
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
import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface Employee {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  shift: string;
  status: string;
  residency: string;
  password?: string;
}

interface AddEmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddEmployee: (employee: Omit<Employee, 'id'>) => void;
}

export const AddEmployeeDialog = ({
  open,
  onOpenChange,
  onAddEmployee
}: AddEmployeeDialogProps) => {
  const { user } = useAuth();
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'department_head' as UserRole,
    department: user?.role === 'app_owner' ? 'Production' : user?.department || 'Production',
    shift: 'Morning',
    position: '',
    password: '',
    status: 'Active',
    residency: 'Resident'
  });
  
  const [acceptedDomains, setAcceptedDomains] = useState<string[]>([]);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    if (!open) return;
    
    const defaultDept = 'Production';
    
    setNewUser({
      name: '',
      email: '',
      role: 'department_head',
      department: defaultDept,
      shift: 'Morning',
      position: '',
      password: '',
      status: 'Active',
      residency: 'Resident'
    });
    
    setEmailError(null);
    setIsSubmitting(false);
    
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
  }, [open, user]);
  
  useEffect(() => {
    if (open) {
      console.log("AddEmployeeDialog opened. Current user:", user?.email, "role:", user?.role);
    }
  }, [open, user]);
  
  const validateEmail = (email: string): boolean => {
    if (!email) return false;
    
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

  const createNewUser = () => {
    try {
      if (!newUser.name.trim() || !newUser.email.trim() || !newUser.position.trim()) {
        toast.error("Please fill all required fields");
        return;
      }
      
      console.log("Creating new user with current user:", user?.email, "role:", user?.role);
      
      if (!validateEmail(newUser.email)) {
        return;
      }
      
      setIsSubmitting(true);
      onAddEmployee(newUser);
      
      setNewUser({
        name: '',
        email: '',
        role: 'department_head' as UserRole,
        department: user?.role === 'app_owner' ? 'Production' : user?.department || 'Production',
        shift: 'Morning',
        position: '',
        password: '',
        status: 'Active',
        residency: 'Resident'
      });
      
      setEmailError(null);
    } catch (error) {
      console.error("Error creating user:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDepartmentSelectionDisabled = false;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>Add New Employee</Button>
      </DialogTrigger>
      <DialogContent>
        {user?.role === 'super_admin' && (
          <p className="text-xs text-muted-foreground mb-2">
            Current user: {user.email} (Role: {user.role})
          </p>
        )}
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
              onChange={(e) => {
                setNewUser({...newUser, email: e.target.value});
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
              value={newUser.password || ''}
              onChange={(e) => setNewUser({...newUser, password: e.target.value})}
              placeholder="Create password for employee"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Optional. Creates a user account that will require email verification.
            </p>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="role">Role *</Label>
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
                <SelectItem value="hr">HR</SelectItem>
                <SelectItem value="super_admin">Super Admin</SelectItem>
                <SelectItem value="employee">Employee</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="department">Department</Label>
            <Select 
              value={newUser.department}
              onValueChange={(value: string) => setNewUser({...newUser, department: value})}
              disabled={isDepartmentSelectionDisabled}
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
            <Label htmlFor="position">Position *</Label>
            <Input 
              id="position"
              value={newUser.position}
              onChange={(e) => setNewUser({...newUser, position: e.target.value})}
              placeholder="Enter position"
            />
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
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={createNewUser} disabled={isSubmitting}>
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
      </DialogContent>
    </Dialog>
  );
};
