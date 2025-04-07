import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserRole, User } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const ImpersonateUsersPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const { user, switchRole } = useAuth();

  useEffect(() => {
    // Fetch users from your data source (e.g., Supabase)
    const fetchUsers = async () => {
      // Replace this with your actual data fetching logic
      const mockUsers = [
        { id: "1", name: "John Doe", email: "john@example.com", role: "employee", department: "Engineering", position: "Developer" },
        { id: "2", name: "Jane Smith", email: "jane@example.com", role: "manager", department: "HR", position: "Manager" },
        { id: "3", name: "Alice Johnson", email: "alice@example.com", role: "department_head", department: "Sales", position: "Head of Sales" },
        { id: "4", name: "Bob Williams", email: "bob@example.com", role: "plant_manager", department: "Production", position: "Plant Manager" },
        { id: "5", name: "Charlie Brown", email: "charlie@example.com", role: "hr", department: "HR", position: "HR Specialist" },
        { id: "6", name: "Diana Miller", email: "diana@example.com", role: "super_admin", department: "IT", position: "System Administrator" },
        { id: "7", name: "Eve Davis", email: "eve@example.com", role: "app_owner", department: "IT", position: "Software Architect" },
      ];
      setUsers(mockUsers);
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRoleChange = (userId: string, role: UserRole) => {
    // Find the user by ID and update their role
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId ? { ...user, role: role } : user
      )
    );
    toast.success("User role updated successfully");
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Impersonate Users</h1>
      <div className="mb-4">
        <Label htmlFor="search" className="block text-sm font-medium text-gray-700">
          Search Users:
        </Label>
        <Input
          type="text"
          id="search"
          placeholder="Enter name or email"
          className="mt-1"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Table>
        <TableCaption>A list of users to impersonate.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredUsers.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (user.role) {
                      handleRoleChange(user.id, user.role as UserRole);
                      switchRole(user.role as UserRole);
                    }
                  }}
                >
                  Impersonate
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default ImpersonateUsersPage;
