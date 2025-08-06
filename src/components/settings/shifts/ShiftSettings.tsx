import { useState, useEffect, useCallback } from "react"
import { ShiftsList } from "./ShiftsList"
import { supabase } from "@/integrations/supabase/client"
import type { Database } from "@/types/supabase-types"
import { Shift } from "@/types"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth"
import { ShiftDialogForm } from "./ShiftDialogForm"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import logger from '@/lib/logger';

type ShiftRow = Database['ShiftSage']['Tables']['shifts']['Row']

export function ShiftSettings() {
  const [shifts, setShifts] = useState<ShiftRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedShift, setSelectedShift] = useState<ShiftRow | null>(null)
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false)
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
        .eq('is_del', false) // Only fetch non-deleted shifts
        .order('name')
      
      if (error) throw error
      
      // Convert to ShiftRow type and add camelCase aliases
      const shiftsData: ShiftRow[] = (data || []).map(shift => ({
        ...shift,
        startTime: shift.start_time,
        endTime: shift.end_time
      }))
      
      setShifts(shiftsData)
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
    // Convert Shift to ShiftRow
    const shiftRow: ShiftRow = {
      id: shift.id,
      company_id: shift.company_id || user?.companyId || '',
      name: shift.name,
      code: shift.code,
      valid_from: shift.valid_from,
      valid_to: shift.valid_to,
      start_time: shift.start_time,
      end_time: shift.end_time,
      break_hrs: shift.break_hrs,
      applicable_days: shift.applicable_days,
      is_active: shift.is_active,
      is_del: shift.is_del || false,
      created_by: shift.created_by,
      created_at: shift.created_at,
      updated_by: shift.updated_by,
      updated_at: shift.updated_at
    }
    
    if (!isNew) {
      // Update existing shift in local state
      setShifts(shifts.map(s => s.id === shiftRow.id ? shiftRow : s))
    } else {
      // Add new shift to local state
      setShifts([...shifts, shiftRow])
    }
    
    setIsShiftModalOpen(false)
  }
  
  // Event handler for removing a shift (mark as inactive)
  const handleRemoveShift = async (shiftId: string) => {
    try {
      // Mark as inactive by setting is_active to false
      const { error } = await supabase
        .from('shifts')
        .update({ is_active: false })
        .eq('id', shiftId)
      
      if (error) throw error
      
      // Update shift in local state
      setShifts(shifts.map(s => s.id === shiftId ? { ...s, is_active: false } : s))
      toast.success("Shift removed successfully")
    } catch (error) {
      logger.error("Error removing shift:", error)
      toast.error("Failed to remove shift")
    }
  }
  
  // Event handler for deleting a shift (mark as deleted)
  const handleDeleteShift = async (shiftId: string) => {
    try {
      // Mark as deleted by setting is_del to true
      const { error } = await supabase
        .from('shifts')
        .update({ is_del: true })
        .eq('id', shiftId)
      
      if (error) throw error
      
      // Remove shift from local state (since we filter by is_del = false)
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
            setIsShiftModalOpen(true)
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
              setIsShiftModalOpen(true)
            }}
            onRemoveShift={handleRemoveShift}
            onDeleteShift={handleDeleteShift}
          />
        )}
      </CardContent>
      
      <Dialog open={isShiftModalOpen} onOpenChange={setIsShiftModalOpen}>
        <DialogContent className="sm:max-w-[600px] lg:max-w-[700px] max-h-[85vh] my-8">
          <DialogHeader className="pb-4">
            <DialogTitle>
              {selectedShift ? "Edit Shift" : "Add New Shift"}
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[70vh] overflow-y-auto">
            <ShiftDialogForm
              shift={selectedShift as Shift}
              onSave={handleSaveShift}
              onCancel={() => setIsShiftModalOpen(false)}
              existingShifts={shifts as Shift[]}
            />
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
