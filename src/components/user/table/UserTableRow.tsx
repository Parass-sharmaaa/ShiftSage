import { TableCell, TableRow } from "@/components/ui/table";
import { User } from "@/types";
import { RoleSelector } from "./RoleSelector";
import { DepartmentSelector } from "./DepartmentSelector";
import { TableActions } from "./TableActions";
import { UserRole } from "@/types";

interface UserTableRowProps {
  user: User;
  handleRoleChange: (userId: string, newRole: UserRole) => void;
  handleDepartmentChange: (userId: string, newDepartment: string) => void;
  handleEditUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  onResetPassword: (user: User) => void;
}

export const UserTableRow = ({
  user,
  handleRoleChange,
  handleDepartmentChange,
  handleEditUser,
  deleteUser,
  onResetPassword
}: UserTableRowProps) => {
  return (
    <TableRow key={user.id}>
      <TableCell className="font-medium">{user.name}</TableCell>
      <TableCell>{user.email}</TableCell>
      <TableCell>
        <RoleSelector 
          role={user.role as UserRole} 
          onChange={(value) => handleRoleChange(user.id, value)} 
        />
      </TableCell>
      <TableCell>
        <DepartmentSelector 
          department={user.department || "no-department"} 
          onChange={(value) => handleDepartmentChange(user.id, value)} 
        />
      </TableCell>
      <TableCell>{user.position}</TableCell>
      <TableCell>
        <TableActions 
          onEdit={() => handleEditUser(user)} 
          onDelete={() => deleteUser(user.id)}
          onResetPassword={() => onResetPassword(user)}
        />
      </TableCell>
    </TableRow>
  );
};
