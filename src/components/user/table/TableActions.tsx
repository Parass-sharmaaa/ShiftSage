
import { Button } from "@/components/ui/button";

interface TableActionsProps {
  onEdit: () => void;
  onDelete: () => void;
}

export const TableActions = ({ onEdit, onDelete }: TableActionsProps) => {
  return (
    <div className="flex gap-2">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={onEdit}
      >
        Edit
      </Button>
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
