
import { Table, TableBody } from "@/components/ui/table";
import { UserRole } from "@/types";
import { UserTableHeader } from "./table/UserTableHeader";
import { UserTableRow } from "./table/UserTableRow";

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

interface UserTableProps {
  users: User[];
  handleRoleChange: (userId: string, newRole: UserRole) => void;
  handleDepartmentChange: (userId: string, newDepartment: string) => void;
  handleEditUser: (user: User) => void;
  deleteUser: (userId: string) => void;
}

export const UserTable = ({
  users,
  handleRoleChange,
  handleDepartmentChange,
  handleEditUser,
  deleteUser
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
          />
        ))}
      </TableBody>
    </Table>
  );
};
