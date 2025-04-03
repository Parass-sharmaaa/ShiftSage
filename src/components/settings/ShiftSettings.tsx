
import { useState } from "react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle, 
  CardFooter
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
import { Plus, Trash2, Edit2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Shift } from "@/types"

export function ShiftSettings() {
  const [shifts, setShifts] = useState<Shift[]>([
    { id: "1", name: "Morning", startTime: "07:00", endTime: "15:00" },
    { id: "2", name: "Afternoon", startTime: "15:00", endTime: "23:00" },
    { id: "3", name: "Night", startTime: "23:00", endTime: "07:00" }
  ])
  
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingShift, setEditingShift] = useState<Shift | null>(null)
  
  // Form state
  const [shiftName, setShiftName] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  
  // Reset form
  const resetForm = () => {
    setShiftName("")
    setStartTime("")
    setEndTime("")
    setEditingShift(null)
  }
  
  // Open dialog for editing a shift
  const openEditDialog = (shift: Shift) => {
    setEditingShift(shift)
    setShiftName(shift.name)
    setStartTime(shift.startTime)
    setEndTime(shift.endTime)
    setDialogOpen(true)
  }
  
  // Open dialog for adding a new shift
  const openAddDialog = () => {
    resetForm()
    setDialogOpen(true)
  }
  
  // Save the current shift (add or update)
  const saveShift = () => {
    // Validation
    if (!shiftName || !startTime || !endTime) {
      toast.error("Please fill out all fields")
      return
    }
    
    if (editingShift) {
      // Update existing shift
      setShifts(shifts.map(s => 
        s.id === editingShift.id 
          ? { ...s, name: shiftName, startTime, endTime } 
          : s
      ))
      toast.success("Shift updated successfully")
    } else {
      // Add new shift
      const newShift: Shift = {
        id: Date.now().toString(),
        name: shiftName,
        startTime,
        endTime
      }
      setShifts([...shifts, newShift])
      toast.success("New shift added successfully")
    }
    
    setDialogOpen(false)
    resetForm()
  }
  
  // Delete a shift
  const deleteShift = (id: string) => {
    if (confirm("Are you sure you want to delete this shift?")) {
      setShifts(shifts.filter(s => s.id !== id))
      toast.success("Shift deleted successfully")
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
            <Button onClick={openAddDialog}>
              <Plus className="mr-2 h-4 w-4" /> Add Shift
            </Button>
          </div>
        </CardHeader>
        <CardContent>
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
        </CardContent>
        <CardFooter className="flex justify-between border-t pt-6">
          <p className="text-sm text-muted-foreground">
            Configure shifts to help organize employee schedules and overtime.
          </p>
          <Button onClick={() => toast.success("Shift configuration saved")}>
            Save Changes
          </Button>
        </CardFooter>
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
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveShift}>
              {editingShift ? "Update Shift" : "Add Shift"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
