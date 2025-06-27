import { useState, useEffect, useCallback } from "react"
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogDescription } from "@/components/ui/dialog"
import { ShiftDialogForm } from "./ShiftDialogForm"
import { ShiftsList } from "./ShiftsList"
import { supabase } from "@/integrations/supabase/client"
import { Shift } from "@/types"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth"
import logger from '@/lib/logger';

export function ShiftSettings() {
  const [shifts, setShifts] = useState<Shift[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null)
  const [isShiftDialogOpen, setIsShiftDialogOpen] = useState(false)
  const { user } = useAuth()

  // Load shifts on mount
  const fetchShifts = useCallback(async () => {
    if (!user?.companyId) {
      logger.error("Missing company ID")
      toast.error("Unable to fetch shifts: No company ID found")
      setIsLoading(false)
      return
    }
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .eq('company_id', user.companyId)
        .eq('is_del', 'N')
        .order('name', { ascending: true })
      if (error) throw error
      // Map to our type format
      const mappedShifts: Shift[] = (data || []).map(shift => ({
        id: shift.id,
        name: shift.name,
        start_time: shift.start_time,
        end_time: shift.end_time,
        startTime: shift.start_time, // Add camelCase aliases
        endTime: shift.end_time,
        created_at: shift.created_at,
        updated_at: shift.updated_at,
        company_id: shift.company_id
      }))
      setShifts(mappedShifts)
    } catch (error) {
      logger.error("Error fetching shifts:", error)
      toast.error("Failed to load shifts")
    } finally {
      setIsLoading(false)
    }
  }, [user]);

  useEffect(() => {
    fetchShifts();
  }, [user, fetchShifts]);

  // Event handler for saving a shift (new or existing)
  const handleSaveShift = (shift: Shift, isNew: boolean) => {
    if (isNew) {
      // Add new shift to local state
      setShifts([...shifts, shift])
    } else {
      // Update existing shift in local state
      setShifts(shifts.map(s => s.id === shift.id ? shift : s))
    }
    
    setIsShiftDialogOpen(false)
  }
  
  // Event handler for deleting a shift
  const handleDeleteShift = async (shiftId: string) => {
    try {
      // Soft delete shift in Supabase
      const { error } = await supabase
        .from('shifts')
        .update({ is_del: 'Y' })
        .eq('id', shiftId)
      
      if (error) throw error
      
      // Remove shift from local state
      setShifts(shifts.filter(s => s.id !== shiftId))
      toast.success("Shift deleted successfully")
    } catch (error) {
      logger.error("Error deleting shift:", error)
      toast.error("Failed to delete shift")
    }
  }
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl font-semibold mb-1">Shift Management</CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Configure and manage work shifts
          </CardDescription>
        </div>
        <Button 
          onClick={() => {
            setSelectedShift(null)
            setIsShiftDialogOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Shift
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ShiftsList 
            shifts={shifts} 
            onEditShift={(shift) => {
              setSelectedShift(shift)
              setIsShiftDialogOpen(true)
            }}
            onDeleteShift={handleDeleteShift}
          />
        )}
      </CardContent>
      
      <Dialog open={isShiftDialogOpen} onOpenChange={setIsShiftDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedShift ? 'Edit Shift' : 'Add New Shift'}
            </DialogTitle>
            <DialogDescription>
              {selectedShift ? 'Update the shift details below.' : 'Configure the work shift hours and details.'}
            </DialogDescription>
          </DialogHeader>
          <ShiftDialogForm 
            shift={selectedShift}
            onSave={handleSaveShift}
            onCancel={() => setIsShiftDialogOpen(false)}
            existingShifts={shifts}
          />
        </DialogContent>
      </Dialog>
    </Card>
  )
}
