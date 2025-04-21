
import { AddUserDialog } from "../AddUserDialog";

interface UsersSectionHeaderProps {
  canCreateUsers: boolean;
  isNewUserDialogOpen: boolean;
  setIsNewUserDialogOpen: (open: boolean) => void;
  onAddUser: (userData: Record<string, unknown>) => void;
}

export const UsersSectionHeader = ({ 
  canCreateUsers,
  isNewUserDialogOpen,
  setIsNewUserDialogOpen,
  onAddUser
}: UsersSectionHeaderProps) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted-foreground">
          Manage user accounts and permissions
        </p>
      </div>
      
      {canCreateUsers && (
        <AddUserDialog
          open={isNewUserDialogOpen}
          onOpenChange={setIsNewUserDialogOpen}
          onAddUser={onAddUser}
        />
      )}
    </div>
  );
};
