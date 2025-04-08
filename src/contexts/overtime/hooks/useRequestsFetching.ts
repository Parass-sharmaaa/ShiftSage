
import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { OvertimeRequest } from '@/types'
import { safeErrorLog } from '@/utils/logging'

/**
 * Hook for fetching overtime requests
 */
export const useRequestsFetching = (
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>,
  baseRefreshRequests: () => Promise<void>
) => {
  
  // Function to fetch requests directly from the database
  const fetchRequestsFromDB = async () => {
    try {
      const { data, error } = await supabase
        .from('overtime_requests')
        .select('*')
        .order('submitted_at', { ascending: false })
      
      if (error) {
        safeErrorLog("OvertimeProvider", error, "Error fetching overtime requests")
        return
      }
      
      if (data) {
        setOvertimeRequests(data)
      }
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error in fetchRequestsFromDB")
    }
  }
  
  // Combined refresh function that utilizes both the base and direct DB methods
  const refreshRequests = async () => {
    await baseRefreshRequests()
    await fetchRequestsFromDB()
  }
  
  return {
    fetchRequestsFromDB,
    refreshRequests
  }
}
