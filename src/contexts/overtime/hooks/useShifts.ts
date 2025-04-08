
import { useState, useEffect } from 'react'
import { Shift } from '@/types'
import { supabase } from '@/integrations/supabase/client'
import { safeErrorLog } from '@/utils/logging'

/**
 * Hook to fetch and manage shift data
 */
export const useShifts = (defaultShifts: Shift[] = []) => {
  const [dbShifts, setDbShifts] = useState<Shift[]>([])
  
  useEffect(() => {
    fetchShifts()
  }, [])
  
  const fetchShifts = async () => {
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .order('name')
        
      if (error) {
        safeErrorLog("OvertimeProvider", error, "Error fetching shifts")
        return
      }
      
      if (data && data.length > 0) {
        const formattedShifts: Shift[] = data.map(shift => ({
          id: shift.id,
          name: shift.name,
          start_time: shift.start_time,
          end_time: shift.end_time,
          startTime: shift.start_time, // Add the camelCase aliases
          endTime: shift.end_time,     // Add the camelCase aliases
          company_id: shift.company_id
        }))
        setDbShifts(formattedShifts)
      }
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error in fetchShifts")
    }
  }
  
  // Get the shifts to use (preferring database shifts if available)
  const shifts = dbShifts.length > 0 ? dbShifts : defaultShifts
  
  // Return getter function that returns current shifts
  const getShifts = () => shifts
  
  return { shifts, getShifts, fetchShifts }
}
