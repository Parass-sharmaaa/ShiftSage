
import { FileQuestion } from "lucide-react";

interface EmptyUserStateProps {
  canCreateUsers: boolean;
}

export const EmptyUserState = ({ canCreateUsers }: EmptyUserStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <FileQuestion className="h-16 w-16 text-muted-foreground mb-4" />
      <h3 className="text-xl font-semibold mb-2">No users found</h3>
      <p className="text-muted-foreground mb-6 max-w-md">
        You haven't added any users yet. {canCreateUsers ? "Click the \"Add New User\" button to get started." : "Please contact an administrator to add users."}
      </p>
    </div>
  );
};
