
import { useState } from "react"
import { toast } from "sonner"
import { Shift } from "@/types"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/auth"
import { logger } from '@/utils/logger';

export function useShiftForm(
  shift: Shift | null,
  validateShift: (name: string, startTime: string, endTime: string, shiftId?: string) => boolean,
  onSave: (shift: Shift, isNew: boolean) => void
) {
  const [shiftName, setShiftName] = useState(shift?.name || "")
  const [startTime, setStartTime] = useState(shift?.start_time || "")
  const [endTime, setEndTime] = useState(shift?.end_time || "")
  const [isSaving, setIsSaving] = useState(false)
  const { user } = useAuth()
  
  // Save the current shift (add or update)
  const saveShift = async () => {
    try {
      if (!user?.companyId) {
        toast.error("Cannot save shift: No company ID found")
        return
      }

      logger.log("Validating shift data")
      // Check for validation errors
      const isValid = validateShift(shiftName, startTime, endTime, shift?.id)
      if (!isValid) return
      
      logger.log("Saving shift:", { shiftName, startTime, endTime, companyId: user.companyId })
      setIsSaving(true)
      
      if (shift) {
        await updateExistingShift()
      } else {
        await createNewShift()
      }
    } catch (error) {
      logger.error("Error in saveShift:", error)
      toast.error("An error occurred while saving the shift")
    } finally {
      setIsSaving(false)
    }
  }

  const updateExistingShift = async () => {
    try {
      logger.log("Updating existing shift")
      // Update existing shift in Supabase
      const { error, data } = await supabase
        .from('shifts')
        .update({
          name: shiftName,
          start_time: startTime,
          end_time: endTime
        })
        .eq('id', shift!.id)
        .select()
      
      if (error) {
        logger.error("Error updating shift:", error)
        toast.error("Failed to update shift")
        return
      }
      
      if (data && data[0]) {
        const updatedShift: Shift = {
          id: data[0].id,
          name: data[0].name,
          start_time: data[0].start_time,
          end_time: data[0].end_time,
          startTime: data[0].start_time, // Add camelCase aliases
          endTime: data[0].end_time,
          company_id: data[0].company_id
        }
        
        onSave(updatedShift, false)
        toast.success("Shift updated successfully")
      }
    } catch (error) {
      logger.error("Error in updateExistingShift:", error)
      toast.error("Failed to update shift")
    }
  }
  
  const createNewShift = async () => {
    try {
      logger.log("Creating new shift")
      // Add new shift to Supabase
      const { data, error } = await supabase
        .from('shifts')
        .insert({
          name: shiftName,
          start_time: startTime,
          end_time: endTime,
          company_id: user!.companyId
        })
        .select()
      
      if (error) {
        logger.error("Error adding shift:", error)
        toast.error("Failed to add shift")
        return
      }
      
      // Add the new shift to local state
      if (data && data[0]) {
        const newShift: Shift = {
          id: data[0].id,
          name: data[0].name,
          start_time: data[0].start_time,
          end_time: data[0].end_time,
          startTime: data[0].start_time, // Add camelCase aliases
          endTime: data[0].end_time,
          company_id: data[0].company_id
        }
        
        onSave(newShift, true)
        toast.success("New shift added successfully")
      }
    } catch (error) {
      logger.error("Error in createNewShift:", error)
      toast.error("Failed to create new shift")
    }
  }
  
  return {
    shiftName,
    setShiftName,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    isSaving,
    saveShift
  }
}
