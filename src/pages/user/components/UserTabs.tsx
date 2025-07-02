import { UserTable } from "@/components/user/UserTable";
import { AddUserDialog } from "@/components/user/AddUserDialog";
import { Button } from "@/components/ui/button";
import { UserPlus, FileQuestion } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SystemUser, useUserManagement } from "../hooks/useUserManagement";

interface UserTabsProps {
  onViewProfile: (user: SystemUser) => void;
  onEdit: (user: SystemUser) => void;
  onChangeStatus: (user: SystemUser) => void;
  onResetPassword: (user: SystemUser) => void;
  isNewUserDialogOpen: boolean;
  onNewUserOpenChange: (open: boolean) => void;
  addUser: (userData: Partial<Omit<SystemUser, 'id'>> & { email: string; name: string; role: string }) => Promise<void>;
}

export function UserTabs({
  onViewProfile,
  onEdit,
  onChangeStatus,
  onResetPassword,
  isNewUserDialogOpen,
  onNewUserOpenChange,
  addUser
}: UserTabsProps) {
  const { users, isLoading } = useUserManagement();

  // Loading state
  if (isLoading && users.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  // Empty state
  if (users.length === 0 && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <FileQuestion className="h-20 w-20 text-muted-foreground/60 mb-6" />
        <h3 className="text-xl font-semibold mb-3">No users found</h3>
        <p className="text-muted-foreground mb-8 max-w-md leading-relaxed">
          You haven't added any users yet. Create your first user account to get started with user management.
        </p>
        <Button
          onClick={() => onNewUserOpenChange(true)}
          size="lg"
          className="flex items-center gap-2"
        >
          <UserPlus className="h-5 w-5" />
          Add First User
        </Button>
      </div>
    );
  }

  // Main content with users
  return (
    <div className="space-y-6">
      {/* Users Table */}
      <UserTable
        users={users}
        viewUserProfile={onViewProfile}
        handleEditUser={onEdit}
        openChangeStatusDialog={onChangeStatus}
        onResetPassword={onResetPassword}
      />

      {/* Add User Dialog */}
      <AddUserDialog
        open={isNewUserDialogOpen}
        onOpenChange={onNewUserOpenChange}
        onAddUser={addUser}
      />
    </div>
  );
} 