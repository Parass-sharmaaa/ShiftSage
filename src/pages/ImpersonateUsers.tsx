
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockUsers } from "@/data/mockData";
import { getRoleLabel } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { User, UserRole } from "@/types";

const ImpersonateUsers = () => {
  const { user, impersonateUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  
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
  
  // Convert mockUsers to proper User type
  const typedUsers: User[] = mockUsers.map(u => ({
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
  
  const filteredUsers = typedUsers.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const handleImpersonate = (userId: string, userName: string) => {
    impersonateUser(userId);
    toast.success(`Now impersonating ${userName}`);
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Impersonate Users</h1>
        <p className="text-muted-foreground">
          As an App Owner, you can temporarily log in as other users to troubleshoot or assist them
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>User Directory</CardTitle>
          <CardDescription>Select a user to impersonate</CardDescription>
          
          <div className="flex items-center space-x-2 mt-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users by name, email, or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={u.avatar} alt={u.name} />
                        <AvatarFallback>
                          {u.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span>{u.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{getRoleLabel(u.role)}</TableCell>
                  <TableCell>{u.department}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleImpersonate(u.id, u.name)}
                      disabled={u.id === user.id}
                    >
                      {u.id === user.id ? "Current User" : "Impersonate"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImpersonateUsers;
