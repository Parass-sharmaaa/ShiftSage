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
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/auth"
import logger from '@/lib/logger';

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
  password?: string;
}

interface Department {
  id: string;
  name: string;
  company_id: string;
}

interface AddUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddUser: (user: Omit<User, 'id'>) => void;
}

export const AddUserDialog = ({
  open,
  onOpenChange,
  onAddUser
}: AddUserDialogProps) => {
  const { user } = useAuth();
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'department_head' as UserRole,
    department: '',
    shift: 'Morning',
    position: '',
    password: '',
    status: 'Active',
    residency: 'Resident'
  });
  
  const [acceptedDomains, setAcceptedDomains] = useState<string[]>([]);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [shifts, setShifts] = useState<string[]>([]);
  const [isLoadingShifts, setIsLoadingShifts] = useState(false);
  
  useEffect(() => {
    if (!open) return;
    
    const fetchCompanyId = async () => {
      try {
        if (user?.companyId) {
          setCompanyId(user.companyId);
          return;
        }
        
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
  
  useEffect(() => {
    if (!companyId || !open) return;
    
    const fetchDepartments = async () => {
      setIsLoadingDepartments(true);
      try {
        logger.debug('Fetching departments for company ID', { companyId });
        const { data, error } = await supabase
          .from('departments')
          .select('id, name, company_id')
          .eq('company_id', companyId);
          
        if (error) {
          throw error;
        }
        
        setDepartments(data || []);
        logger.debug('Fetched departments', { count: data?.length || 0 });
        
        if (data && data.length > 0) {
          setNewUser(prev => ({
            ...prev, 
            department: data[0].name
          }));
        }
      } catch (error) {
        logger.error('Error fetching departments:', error);
        toast.error('Failed to load departments');
      } finally {
        setIsLoadingDepartments(false);
      }
    };
    
    fetchDepartments();
  }, [companyId, open]);

  // Fetch shifts
  useEffect(() => {
    if (!open) return;
    
    const fetchShifts = async () => {
      setIsLoadingShifts(true);
      try {
        const { data, error } = await supabase
          .from('shifts')
          .select('name')
          .order('name');
          
        if (error) {
          throw error;
        }
        
        if (data && data.length > 0) {
          const shiftNames = data.map(shift => shift.name);
          setShifts(shiftNames);
          // Set default shift if available
          setNewUser(prev => ({
            ...prev,
            shift: shiftNames[0]
          }));
        }
      } catch (error) {
        logger.error('Error fetching shifts:', error);
        toast.error('Failed to load shifts');
      } finally {
        setIsLoadingShifts(false);
      }
    };
    
    fetchShifts();
  }, [open]);
  
  useEffect(() => {
    if (!open) return;
    
    setNewUser({
      name: '',
      email: '',
      role: 'department_head',
      department: departments.length > 0 ? departments[0].name : '',
      shift: shifts.length > 0 ? shifts[0] : 'Morning',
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
  }, [open, departments, shifts]);
  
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
      
      if (!validateEmail(newUser.email)) {
        return;
      }
      
      setIsSubmitting(true);
      onAddUser(newUser);
      
      setNewUser({
        name: '',
        email: '',
        role: 'department_head',
        department: departments.length > 0 ? departments[0].name : '',
        shift: shifts.length > 0 ? shifts[0] : 'Morning',
        position: '',
        password: '',
        status: 'Active',
        residency: 'Resident'
      });
      
      setEmailError(null);
    } catch (error) {
      logger.error("Error creating user:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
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
              placeholder="Create password for user"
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
              disabled={isLoadingDepartments}
            >
              <SelectTrigger>
                <SelectValue placeholder={isLoadingDepartments ? "Loading departments..." : "Select department"} />
              </SelectTrigger>
              <SelectContent>
                {departments.length > 0 ? (
                  departments.map(dept => (
                    <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                  ))
                ) : (
                  <SelectItem value="" disabled>No departments found</SelectItem>
                )}
              </SelectContent>
            </Select>
            {departments.length === 0 && !isLoadingDepartments && (
              <p className="text-xs text-amber-600 mt-1">
                No departments found. Please create departments in settings first.
              </p>
            )}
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
              "Create User"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
