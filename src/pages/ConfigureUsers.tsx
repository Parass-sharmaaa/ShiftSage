import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/auth";
import { User, UserRole } from "@/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";

const ConfigureUsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newUser, setNewUser] = useState({
    email: "",
    role: "employee" as UserRole,
    name: "",
    department: "",
    position: "",
    shift: "",
    status: "active",
    residency: "",
  });
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();
  const { user: authUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      // Simulate fetching users from a database or API
      const mockUsers: User[] = [
        {
          id: "1",
          email: "john.doe@example.com",
          role: "employee",
          name: "John Doe",
          department: "Engineering",
          position: "Software Engineer",
          shift: "Morning",
          status: "active",
          residency: "Resident",
        },
        {
          id: "2",
          email: "jane.smith@example.com",
          role: "department_head",
          name: "Jane Smith",
          department: "Marketing",
          position: "Marketing Manager",
          shift: "Morning",
          status: "active",
          residency: "Resident",
        },
        {
          id: "3",
          email: "admin@example.com",
          role: "super_admin",
          name: "Admin User",
          department: "IT",
          position: "System Administrator",
          shift: "Morning",
          status: "active",
          residency: "Resident",
        },
      ];
      setUsers(mockUsers);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (userId: string, role: UserRole) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId ? { ...user, role: role } : user
      )
    );
    toast({
      title: "Role Updated",
      description: `User role updated to ${role}`,
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (role: UserRole) => {
    setNewUser((prev) => ({ ...prev, role: role }));
  };

  const createUser = async () => {
    if (!newUser.email || !newUser.name || !newUser.department || !newUser.position) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    try {
      // Simulate creating a user
      const newUserWithId: User = {
        ...newUser,
        id: String(Date.now()), // Mock ID
      };
      setUsers((prevUsers) => [...prevUsers, newUserWithId]);
      setNewUser({
        email: "",
        role: "employee",
        name: "",
        department: "",
        position: "",
        shift: "",
        status: "active",
        residency: "",
      });
      toast({
        title: "User Created",
        description: `User ${newUser.email} created with role ${newUser.role}`,
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to create user");
    } finally {
      setIsCreating(false);
    }
  };

  if (!authUser || authUser.role !== "super_admin") {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Unauthorized</AlertTitle>
          <AlertDescription>
            You do not have permission to access this page.
          </AlertDescription>
        </Alert>
        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="mr-2" /> Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <Card>
        <CardHeader>
          <CardTitle>Configure Users</CardTitle>
          <CardDescription>
            Manage user roles and permissions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-4">
            <h2 className="text-lg font-semibold">Create New User</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  type="text"
                  id="name"
                  name="name"
                  value={newUser.name}
                  onChange={handleInputChange}
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  type="email"
                  id="email"
                  name="email"
                  value={newUser.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                />
              </div>
              <div>
                <Label htmlFor="department">Department *</Label>
                <Input
                  type="text"
                  id="department"
                  name="department"
                  value={newUser.department}
                  onChange={handleInputChange}
                  placeholder="Enter department"
                />
              </div>
              <div>
                <Label htmlFor="position">Position *</Label>
                <Input
                  type="text"
                  id="position"
                  name="position"
                  value={newUser.position}
                  onChange={handleInputChange}
                  placeholder="Enter position"
                />
              </div>
              <div>
                <Label htmlFor="shift">Shift</Label>
                <Input
                  type="text"
                  id="shift"
                  name="shift"
                  value={newUser.shift}
                  onChange={handleInputChange}
                  placeholder="Enter shift (optional)"
                />
              </div>
              <div>
                <Label htmlFor="role">Role *</Label>
                <Select onValueChange={(role) => handleSelectChange(role as UserRole)} value={newUser.role}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="department_head">Department Head</SelectItem>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                    <SelectItem value="hr">HR</SelectItem>
                    <SelectItem value="plant_manager">Plant Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={createUser} disabled={isCreating}>
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create User"
              )}
            </Button>
          </div>
          <div className="mt-8">
            <h2 className="text-lg font-semibold">Existing Users</h2>
            {loading ? (
              <div>Loading users...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Select
                          defaultValue={user.role}
                          onValueChange={(role) =>
                            handleRoleChange(user.id, role as UserRole)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="employee">Employee</SelectItem>
                            <SelectItem value="department_head">Department Head</SelectItem>
                            <SelectItem value="super_admin">Super Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConfigureUsersPage;
