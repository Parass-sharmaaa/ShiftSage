import { Button } from "@/components/ui/button";
import { Key } from "lucide-react";
import { useAuth } from "@/contexts/auth";
import { adminPasswordResetService } from "@/services/adminPasswordResetService";

interface TableActionsProps {
  onEdit: () => void;
  onDelete: () => void;
  onResetPassword: () => void;
}

export const TableActions = ({ onEdit, onDelete, onResetPassword }: TableActionsProps) => {
  const { user } = useAuth();
  const canResetPasswords = user?.role ? adminPasswordResetService.canResetPasswords(user.role) : false;

  return (
    <div className="flex gap-2">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={onEdit}
      >
        Edit
      </Button>
      {canResetPasswords && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onResetPassword}
          className="text-blue-600 hover:text-blue-800"
        >
          <Key className="h-4 w-4 mr-1" />
          Reset Password
        </Button>
      )}
      <Button 
        variant="ghost" 
        size="sm" 
        className="text-red-500" 
        onClick={onDelete}
      >
        Delete
      </Button>
    </div>
  );
};
