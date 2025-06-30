import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { User } from "@/types";
import { UserTableRow } from "./table/UserTableRow";
import { UserTableHeader } from "./table/UserTableHeader";
import { UserRole } from "@/types";

interface UserTableProps {
  users: User[];
  handleRoleChange: (userId: string, newRole: UserRole) => void;
  handleDepartmentChange: (userId: string, newDepartment: string) => void;
  handleEditUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  onResetPassword: (user: User) => void;
}

export const UserTable = ({
  users,
  handleRoleChange,
  handleDepartmentChange,
  handleEditUser,
  deleteUser,
  onResetPassword
}: UserTableProps) => {
  return (
    <Table>
      <UserTableHeader />
      <TableBody>
        {users.map((user) => (
          <UserTableRow
            key={user.id}
            user={user}
            handleRoleChange={handleRoleChange}
            handleDepartmentChange={handleDepartmentChange}
            handleEditUser={handleEditUser}
            deleteUser={deleteUser}
            onResetPassword={onResetPassword}
          />
        ))}
      </TableBody>
    </Table>
  );
};
