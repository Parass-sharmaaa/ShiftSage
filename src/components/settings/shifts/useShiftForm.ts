import { useState } from "react"
import { toast } from "sonner"
import { Shift } from "@/types"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/auth"
import logger from '@/lib/logger';

export function useShiftForm(
  shift: Shift | null,
  validateShift: (category: string, shiftName: string, startTime: string, endTime: string, breakHrs: number, applicableDays: number[]) => boolean,
  onSave: (shift: Shift, isNew: boolean) => void
) {
  const [category, setCategory] = useState(shift?.name || "")
  const [shiftName, setShiftName] = useState(shift?.code || "")
  const [startTime, setStartTime] = useState(shift?.start_time || "")
  const [endTime, setEndTime] = useState(shift?.end_time || "")
  const [validFrom, setValidFrom] = useState(shift?.valid_from || "")
  const [breakHrs, setBreakHrs] = useState(shift?.break_hrs || 0)
  const [applicableDays, setApplicableDays] = useState<number[]>(shift?.applicable_days || [0, 1, 2, 3, 4, 5, 6])
  const [isSaving, setIsSaving] = useState(false)
  const { user } = useAuth()
  
  // Save the current shift using immutable versioning
  const saveShift = async () => {
    try {
      if (!user?.companyId) {
        toast.error("Cannot save shift: No company ID found")
        return
      }

      logger.debug("Validating shift data")
      // Check for validation errors
      const isValid = validateShift(category, shiftName, startTime, endTime, breakHrs, applicableDays)
      if (!isValid) return
      
      logger.debug("Saving shift using immutable versioning", { 
        category, 
        shiftName, 
        startTime, 
        endTime, 
        companyId: user.companyId,
        isEdit: !!shift 
      })
      setIsSaving(true)
      
      // Use upsert_shift RPC for immutable versioning
      await upsertShift()
    } catch (error) {
      logger.error("Error in saveShift:", error)
      toast.error("An error occurred while saving the shift")
    } finally {
      setIsSaving(false)
    }
  }

  const upsertShift = async () => {
    try {
      // Get today's date in YYYY-MM-DD format
      const today = new Date().toISOString().split('T')[0]
      
      // Validate that valid_from is not before today
      if (validFrom && validFrom < today) {
        toast.error("Valid From date cannot be before today")
        return
      }
      
      // Prepare the parameters for upsert_shift RPC
      const params = {
        p_company_id: user!.companyId,
        p_name: category, // Category maps to name
        p_code: shiftName, // Shift Name maps to code
        p_start_time: startTime || null,
        p_end_time: endTime || null,
        p_break_hrs: breakHrs || 0,
        p_valid_from: validFrom || today, // Default to today if not provided
        p_applicable_days: applicableDays.length > 0 ? applicableDays : [0, 1, 2, 3, 4, 5, 6], // Default to all days if none selected
        p_replaces_id: shift?.id || null // Only for edit mode
      }

      logger.debug("Calling upsert_shift RPC", params)

      const { data, error } = await supabase.rpc('upsert_shift', params)
      
      if (error) {
        logger.error("upsert_shift RPC error:", { message: error.message, code: error.code })
        toast.error("Failed to save shift")
        return
      }
      
      if (data) {
        // Convert the returned shift data to our Shift interface
        const savedShift: Shift = {
          id: data.id,
          name: data.name,
          code: data.code,
          valid_from: data.valid_from,
          valid_to: data.valid_to,
          start_time: data.start_time,
          end_time: data.end_time,
          startTime: data.start_time, // Add camelCase aliases
          endTime: data.end_time,
          break_hrs: data.break_hrs,
          applicable_days: data.applicable_days,
          is_active: data.is_active,
          is_del: data.is_del || false,
          created_by: data.created_by,
          created_at: data.created_at,
          updated_by: data.updated_by,
          updated_at: data.updated_at,
          company_id: data.company_id
        }
        
        const isNew = !shift // If no shift was provided, it's a new shift
        onSave(savedShift, isNew)
        
        const message = isNew ? "New shift added successfully" : "Shift updated successfully"
        toast.success(message)
        
        logger.debug("Shift saved successfully", { 
          shiftId: data.id, 
          isNew, 
          replacesId: shift?.id 
        })
      }
    } catch (error) {
      logger.error("Error in upsertShift:", error)
      toast.error("Failed to save shift")
    }
  }
  
  return {
    category,
    setCategory,
    shiftName,
    setShiftName,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    validFrom,
    setValidFrom,
    breakHrs,
    setBreakHrs,
    applicableDays,
    setApplicableDays,
    isSaving,
    saveShift
  }
}
