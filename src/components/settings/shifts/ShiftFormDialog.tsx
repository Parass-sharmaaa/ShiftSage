
import { ShiftDialogForm } from "./ShiftDialogForm"
import { Shift } from "@/types"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface ShiftFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  shift: Shift | null
  onSave: (shift: Shift, isNew: boolean) => void
  existingShifts: Shift[]
}

export function ShiftFormDialog({ 
  open, 
  onOpenChange, 
  shift, 
  onSave,
  existingShifts
}: ShiftFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{shift ? "Edit Shift" : "Add New Shift"}</DialogTitle>
          <DialogDescription>
            {shift 
              ? "Edit shift details. This will create a new version that replaces the current shift." 
              : "Configure a new shift for your organization."}
          </DialogDescription>
        </DialogHeader>
        
        <ShiftDialogForm 
          shift={shift} 
          onSave={onSave} 
          onCancel={() => onOpenChange(false)} 
          existingShifts={existingShifts} 
        />
      </DialogContent>
    </Dialog>
  )
}
