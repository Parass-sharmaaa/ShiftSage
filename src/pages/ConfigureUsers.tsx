
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { User, UserRole } from "@/types";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UsersIcon, UserPlusIcon, Building } from "lucide-react";
import { toast } from "sonner";
import { mockUsers } from "@/data/mockData";
import { getRoleLabel } from "@/lib/utils";

const ConfigureUsers = () => {
  const { user } = useAuth();
  // Ensure mockUsers match the User type by filtering out non-conforming properties
  const initialUsers: User[] = mockUsers.map(u => ({
    id: u.id,
    email: u.email,
    name: u.name,
    firstName: u.firstName || "",
    lastName: u.lastName || "",
    role: u.role as UserRole,
    department: u.department,
    position: u.position,
    shift: u.shift,
    isActive: true,
    avatar: u.avatar
  }));
  
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "department_head" as UserRole,
    department: "Production",
    position: "",
    shift: "Morning"
  });
  
  if (user?.role !== 'app_owner') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Access Denied</h1>
          <p className="text-muted-foreground">
            Only App Owners can access this page.
          </p>
        </div>
      </div>
    );
  }
  
  const handleAddUser = () => {
    if (!newUser.firstName || !newUser.lastName || !newUser.email || !newUser.position) {
      toast.error("Please fill all required fields");
      return;
    }
    
    const userToAdd: User = {
      id: Date.now().toString(),
      name: `${newUser.firstName} ${newUser.lastName}`,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email,
      role: newUser.role,
      department: newUser.department,
      position: newUser.position,
      shift: newUser.shift,
      isActive: true,
      avatar: `/avatar-${Math.floor(Math.random() * 5) + 1}.png`
    };
    
    setUsers([...users, userToAdd]);
    setNewUser({
      firstName: "",
      lastName: "",
      email: "",
      role: "department_head",
      department: "Production",
      position: "",
      shift: "Morning"
    });
    setIsAddDialogOpen(false);
    toast.success("User added successfully");
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Configure Users</h1>
          <p className="text-muted-foreground">
            Configure user accounts and roles for ShiftSage companies
          </p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <UserPlusIcon className="h-4 w-4" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New User</DialogTitle>
              <DialogDescription>
                Create a new user with appropriate role and permissions
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="first-name">First Name *</Label>
                  <Input 
                    id="first-name"
                    value={newUser.firstName}
                    onChange={(e) => setNewUser({...newUser, firstName: e.target.value})}
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="last-name">Last Name *</Label>
                  <Input 
                    id="last-name"
                    value={newUser.lastName}
                    onChange={(e) => setNewUser({...newUser, lastName: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="email">Email *</Label>
                <Input 
                  id="email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                />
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
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Production">Production</SelectItem>
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Quality Control">Quality Control</SelectItem>
                    <SelectItem value="Maintenance">Maintenance</SelectItem>
                    <SelectItem value="Human Resources">Human Resources</SelectItem>
                    <SelectItem value="Administration">Administration</SelectItem>
                    <SelectItem value="MetaSage">MetaSage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="position">Position *</Label>
                <Input 
                  id="position"
                  value={newUser.position}
                  onChange={(e) => setNewUser({...newUser, position: e.target.value})}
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
                    <SelectItem value="Morning">Morning</SelectItem>
                    <SelectItem value="Afternoon">Afternoon</SelectItem>
                    <SelectItem value="Night">Night</SelectItem>
                    <SelectItem value="Day">Day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddUser}>Add User</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>User Directory</CardTitle>
          <CardDescription>All configured users for ShiftSage companies</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Position</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={u.avatar} alt={u.name} />
                        <AvatarFallback>
                          {u.firstName?.[0]}{u.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span>{u.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{getRoleLabel(u.role)}</TableCell>
                  <TableCell>{u.department}</TableCell>
                  <TableCell>{u.position}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConfigureUsers;
