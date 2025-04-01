
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface ProfileActionButtonsProps {
  onClose: () => void;
}

export function ProfileActionButtons({ onClose }: ProfileActionButtonsProps) {
  const handleExport = () => {
    console.log('Exporting employee profile');
    try {
      // Export logic here
      toast.success("Employee profile exported successfully");
    } catch (error) {
      console.error('Error exporting profile:', error);
      toast.error("Failed to export employee profile");
    }
  };

  return (
    <div className="flex justify-end gap-2 mt-6">
      <Button variant="outline" onClick={onClose}>Close</Button>
      <Button onClick={handleExport}>Export Profile</Button>
    </div>
  )
}
