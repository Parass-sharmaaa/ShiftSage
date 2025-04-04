
import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Shift } from "@/types"
import { supabase } from "@/integrations/supabase/client"
import { useShiftValidation } from "./useShiftValidation"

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
  const [shiftName, setShiftName] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  
  const { validationError, validateShift } = useShiftValidation(existingShifts)
  
  // Reset form when dialog opens/closes or shift changes
  useEffect(() => {
    if (open) {
      if (shift) {
        setShiftName(shift.name)
        setStartTime(shift.startTime)
        setEndTime(shift.endTime)
      } else {
        setShiftName("")
        setStartTime("")
        setEndTime("")
      }
    }
  }, [open, shift])
  
  // Save the current shift (add or update)
  const saveShift = async () => {
    // Check for validation errors
    const isValid = validateShift(shiftName, startTime, endTime, shift?.id)
    if (!isValid) return
    
    try {
      setIsSaving(true)
      
      if (shift) {
        // Update existing shift in Supabase
        const { error, data } = await supabase
          .from('shifts')
          .update({
            name: shiftName,
            start_time: startTime,
            end_time: endTime
          })
          .eq('id', shift.id)
          .select()
        
        if (error) {
          console.error("Error updating shift:", error)
          toast.error("Failed to update shift")
          return
        }
        
        if (data && data[0]) {
          const updatedShift: Shift = {
            id: data[0].id,
            name: data[0].name,
            startTime: data[0].start_time,
            endTime: data[0].end_time
          }
          
          onSave(updatedShift, false)
          toast.success("Shift updated successfully")
        }
      } else {
        // Add new shift to Supabase
        const { data, error } = await supabase
          .from('shifts')
          .insert({
            name: shiftName,
            start_time: startTime,
            end_time: endTime
          })
          .select()
        
        if (error) {
          console.error("Error adding shift:", error)
          toast.error("Failed to add shift")
          return
        }
        
        // Add the new shift to local state
        if (data && data[0]) {
          const newShift: Shift = {
            id: data[0].id,
            name: data[0].name,
            startTime: data[0].start_time,
            endTime: data[0].end_time
          }
          
          onSave(newShift, true)
          toast.success("New shift added successfully")
        }
      }
    } catch (error) {
      console.error("Error in saveShift:", error)
      toast.error("An error occurred while saving the shift")
    } finally {
      setIsSaving(false)
    }
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{shift ? "Edit Shift" : "Add New Shift"}</DialogTitle>
          <DialogDescription>
            {shift 
              ? "Update the details for this shift." 
              : "Configure a new shift for your organization."}
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="shift-name">Shift Name</Label>
            <Input 
              id="shift-name" 
              value={shiftName} 
              onChange={(e) => setShiftName(e.target.value)}
              placeholder="e.g., Morning Shift"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="start-time">Start Time</Label>
              <Input 
                id="start-time" 
                type="time" 
                value={startTime} 
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="end-time">End Time</Label>
              <Input 
                id="end-time" 
                type="time" 
                value={endTime} 
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>
          
          {validationError && (
            <div className="text-sm text-destructive">{validationError}</div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={saveShift} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {shift ? "Updating..." : "Adding..."}
              </>
            ) : (
              shift ? "Update Shift" : "Add Shift"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
