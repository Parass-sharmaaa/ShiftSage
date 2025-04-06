
import { useState, useEffect } from "react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Loader2, AlertTriangle } from "lucide-react"
import { toast } from "sonner"
import { Shift } from "@/types"
import { supabase } from "@/integrations/supabase/client"
import { ShiftsList } from "./ShiftsList"
import { ShiftFormDialog } from "./ShiftFormDialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import ErrorBoundary from "@/components/common/ErrorBoundary"

export function ShiftSettings() {
  const [shifts, setShifts] = useState<Shift[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingShift, setEditingShift] = useState<Shift | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Fetch shifts from Supabase
  useEffect(() => {
    fetchShifts()
  }, [])
  
  async function fetchShifts() {
    try {
      setIsLoading(true)
      setError(null)
      
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .order('name', { ascending: true })
      
      if (error) {
        console.error("Error fetching shifts:", error)
        setError(`Failed to load shifts: ${error.message}`)
        toast.error(`Failed to load shifts: ${error.message}`)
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
    } catch (error: any) {
      console.error("Error in fetchShifts:", error)
      setError(error.message || "An error occurred while loading shifts")
      toast.error("An error occurred while loading shifts")
    } finally {
      setIsLoading(false)
    }
  }
  
  // Open dialog for editing a shift
  const openEditDialog = (shift: Shift) => {
    setEditingShift(shift)
    setDialogOpen(true)
  }
  
  // Open dialog for adding a new shift
  const openAddDialog = () => {
    setEditingShift(null)
    setDialogOpen(true)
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
          toast.error(`Failed to delete shift: ${error.message}`)
          return
        }
        
        // Update local state
        setShifts(shifts.filter(s => s.id !== id))
        toast.success("Shift deleted successfully")
      } catch (error: any) {
        console.error("Error in deleteShift:", error)
        toast.error(error.message || "An error occurred while deleting the shift")
      }
    }
  }
  
  // Handle successful save from ShiftFormDialog
  const handleShiftSaved = (savedShift: Shift, isNew: boolean) => {
    if (isNew) {
      setShifts([...shifts, savedShift])
      toast.success("New shift added successfully")
    } else {
      setShifts(shifts.map(s => s.id === savedShift.id ? savedShift : s))
      toast.success("Shift updated successfully")
    }
    setDialogOpen(false)
  }
  
  return (
    <ErrorBoundary>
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
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {isLoading ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <ShiftsList 
              shifts={shifts} 
              onEdit={openEditDialog} 
              onDelete={deleteShift} 
            />
          )}
        </CardContent>
      </Card>
      
      <ShiftFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        shift={editingShift}
        onSave={handleShiftSaved}
        existingShifts={shifts}
      />
    </ErrorBoundary>
  );
}
