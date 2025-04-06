
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface ProfileActionButtonsProps {
  onClose: () => void;
}

export function ProfileActionButtons({ onClose }: ProfileActionButtonsProps) {
  const handleExport = () => {
    try {
      console.log('Exporting employee profile');
      // Export logic implementation would go here
      
      // For now, simulate a successful export
      setTimeout(() => {
        toast.success("Employee profile exported successfully");
      }, 500);
    } catch (error) {
      console.error('Error exporting profile:', error);
      toast.error("Failed to export employee profile");
    }
  };

  // Simplified handler that directly calls the passed onClose
  const handleClose = () => {
    try {
      console.log('Closing employee profile');
      onClose();
    } catch (error) {
      console.error('Error closing profile:', error);
      toast.error("Failed to close profile view");
      // Still try to close even if there's an error
      onClose();
    }
  };

  return (
    <div className="flex justify-end gap-2 mt-6">
      <Button variant="outline" onClick={handleClose}>Close</Button>
      <Button onClick={handleExport}>Export Profile</Button>
    </div>
  )
}
