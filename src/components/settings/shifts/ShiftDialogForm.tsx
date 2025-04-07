import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DialogFooter } from "@/components/ui/dialog"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Shift } from "@/types"
import { useShiftValidation } from "./useShiftValidation"
import { useShiftForm } from "./useShiftForm"

interface ShiftDialogFormProps {
  shift: Shift | null
  onSave: (shift: Shift, isNew: boolean) => void
  onCancel: () => void
  existingShifts: Shift[]
}

export function ShiftDialogForm({ 
  shift, 
  onSave, 
  onCancel,
  existingShifts
}: ShiftDialogFormProps) {
  const { validationError, validateShift } = useShiftValidation(existingShifts)
  const { 
    shiftName, 
    setShiftName, 
    startTime, 
    setStartTime, 
    endTime, 
    setEndTime,
    isSaving, 
    saveShift 
  } = useShiftForm(shift, validateShift, onSave)
  
  // Reset form when shift changes
  useEffect(() => {
    if (shift) {
      setShiftName(shift.name)
      setStartTime(shift.start_time)
      setEndTime(shift.end_time)
    } else {
      setShiftName("")
      setStartTime("")
      setEndTime("")
    }
  }, [shift, setShiftName, setStartTime, setEndTime])
  
  return (
    <>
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
        <Button variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button onClick={() => saveShift()} disabled={isSaving}>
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
    </>
  )
}
