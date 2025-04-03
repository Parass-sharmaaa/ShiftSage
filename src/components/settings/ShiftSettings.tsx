
import { useState, useEffect } from "react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus, Trash2, Edit2, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Shift } from "@/types"
import { supabase } from "@/integrations/supabase/client"

export function ShiftSettings() {
  const [shifts, setShifts] = useState<Shift[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingShift, setEditingShift] = useState<Shift | null>(null)
  
  // Form state
  const [shiftName, setShiftName] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [validationError, setValidationError] = useState("")
  
  // Fetch shifts from Supabase
  useEffect(() => {
    async function fetchShifts() {
      try {
        setIsLoading(true)
        const { data, error } = await supabase
          .from('shifts')
          .select('*')
          .order('name', { ascending: true })
        
        if (error) {
          console.error("Error fetching shifts:", error)
          toast.error("Failed to load shifts")
          return
        }
        
        // Map the Supabase data to our Shift type
        const mappedShifts: Shift[] = data.map(shift => ({
          id: shift.id,
          name: shift.name,
          startTime: shift.start_time,
          endTime: shift.end_time
        }))
        
        setShifts(mappedShifts)
      } catch (error) {
        console.error("Error in fetchShifts:", error)
        toast.error("An error occurred while loading shifts")
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchShifts()
  }, [])
  
  // Reset form
  const resetForm = () => {
    setShiftName("")
    setStartTime("")
    setEndTime("")
    setEditingShift(null)
    setValidationError("")
  }
  
  // Open dialog for editing a shift
  const openEditDialog = (shift: Shift) => {
    setEditingShift(shift)
    setShiftName(shift.name)
    setStartTime(shift.startTime)
    setEndTime(shift.endTime)
    setValidationError("")
    setDialogOpen(true)
  }
  
  // Open dialog for adding a new shift
  const openAddDialog = () => {
    resetForm()
    setDialogOpen(true)
  }

  // Check if shifts overlap
  const checkShiftsOverlap = (newStart: string, newEnd: string, currentShiftId?: string): boolean => {
    // Convert times to minutes for easier comparison
    const newStartMinutes = convertTimeToMinutes(newStart);
    const newEndMinutes = convertTimeToMinutes(newEnd);
    
    // Loop through existing shifts
    for (const shift of shifts) {
      // Skip the current shift if we're editing
      if (currentShiftId && shift.id === currentShiftId) continue;
      
      const shiftStartMinutes = convertTimeToMinutes(shift.startTime);
      const shiftEndMinutes = convertTimeToMinutes(shift.endTime);
      
      // Check for overlap
      if (
        (newStartMinutes >= shiftStartMinutes && newStartMinutes < shiftEndMinutes) ||
        (newEndMinutes > shiftStartMinutes && newEndMinutes <= shiftEndMinutes) ||
        (newStartMinutes <= shiftStartMinutes && newEndMinutes >= shiftEndMinutes)
      ) {
        return true;
      }
    }
    
    return false;
  }

  // Convert HH:MM time to minutes for comparison
  const convertTimeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }
  
  // Save the current shift (add or update)
  const saveShift = async () => {
    // Validation
    if (!shiftName || !startTime || !endTime) {
      setValidationError("Please fill out all fields");
      return;
    }
    
    // Check if shifts overlap
    const overlaps = checkShiftsOverlap(startTime, endTime, editingShift?.id);
    if (overlaps) {
      setValidationError("This shift overlaps with an existing shift. Please adjust the time.");
      return;
    }
    
    try {
      setIsSaving(true)
      setValidationError("")
      
      if (editingShift) {
        // Update existing shift in Supabase
        const { error } = await supabase
          .from('shifts')
          .update({
            name: shiftName,
            start_time: startTime,
            end_time: endTime
          })
          .eq('id', editingShift.id)
        
        if (error) {
          console.error("Error updating shift:", error)
          toast.error("Failed to update shift")
          return
        }
        
        // Update local state
        setShifts(shifts.map(s => 
          s.id === editingShift.id 
            ? { ...s, name: shiftName, startTime, endTime } 
            : s
        ))
        
        toast.success("Shift updated successfully")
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
          
          setShifts([...shifts, newShift])
          toast.success("New shift added successfully")
        }
      }
      
      setDialogOpen(false)
      resetForm()
    } catch (error) {
      console.error("Error in saveShift:", error)
      toast.error("An error occurred while saving the shift")
    } finally {
      setIsSaving(false)
    }
  }
  
  // Delete a shift
  const deleteShift = async (id: string) => {
    if (confirm("Are you sure you want to delete this shift?")) {
      try {
        // Delete from Supabase
        const { error } = await supabase
          .from('shifts')
          .delete()
          .eq('id', id)
        
        if (error) {
          console.error("Error deleting shift:", error)
          toast.error("Failed to delete shift")
          return
        }
        
        // Update local state
        setShifts(shifts.filter(s => s.id !== id))
        toast.success("Shift deleted successfully")
      } catch (error) {
        console.error("Error in deleteShift:", error)
        toast.error("An error occurred while deleting the shift")
      }
    }
  }
  
  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Shift Configuration</CardTitle>
              <CardDescription>Configure the shifts for your organization</CardDescription>
            </div>
            <Button onClick={openAddDialog} disabled={isLoading}>
              <Plus className="mr-2 h-4 w-4" /> Add Shift
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Shift Name</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>End Time</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shifts.map((shift) => (
                  <TableRow key={shift.id}>
                    <TableCell className="font-medium">{shift.name}</TableCell>
                    <TableCell>{shift.startTime}</TableCell>
                    <TableCell>{shift.endTime}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(shift)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteShift(shift.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {shifts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                      No shifts configured. Click "Add Shift" to create your first shift.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      
      {/* Add/Edit Shift Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingShift ? "Edit Shift" : "Add New Shift"}</DialogTitle>
            <DialogDescription>
              {editingShift 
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
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={saveShift} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {editingShift ? "Updating..." : "Adding..."}
                </>
              ) : (
                editingShift ? "Update Shift" : "Add Shift"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
