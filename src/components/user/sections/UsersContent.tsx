import { Skeleton } from "@/components/ui/skeleton";
import { UserTable } from "../UserTable";
import { EmptyUserState } from "./EmptyUserState";
import { UserRole } from "@/types";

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
}

interface UsersContentProps {
  isLoading: boolean;
  users: User[];
  canCreateUsers: boolean;
  handleRoleChange: (userId: string, newRole: UserRole) => void;
  handleDepartmentChange: (userId: string, newDepartment: string) => void;
  handleEditUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  onResetPassword: (user: User) => void;
}

export const UsersContent = ({
  isLoading,
  users,
  canCreateUsers,
  handleRoleChange,
  handleDepartmentChange,
  handleEditUser,
  deleteUser,
  onResetPassword
}: UsersContentProps) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }
  
  if (users.length === 0) {
    return <EmptyUserState canCreateUsers={canCreateUsers} />;
  }
  
  return (
    <UserTable
      users={users}
      handleRoleChange={handleRoleChange}
      handleDepartmentChange={handleDepartmentChange}
      handleEditUser={handleEditUser}
      deleteUser={deleteUser}
      onResetPassword={onResetPassword}
    />
  );
};
