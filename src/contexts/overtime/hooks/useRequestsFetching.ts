import { supabase } from '@/integrations/supabase/client'
import { OvertimeRequest } from '@/types'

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
        return
      }
      
      if (data) {
        setOvertimeRequests(data)
      }
    } catch {
      // Error in fetchRequestsFromDB; optionally handle/log
    }
  }
  
  // Combined refresh function that uses only one method to prevent infinite loops
  const refreshRequests = async () => {
    // Only use one method to fetch data to prevent duplicate fetches
    // This prevents infinite loops when multiple components call refreshRequests
    await baseRefreshRequests()
    // Don't call fetchRequestsFromDB() here as it causes duplicate fetches
  }
  
  return {
    fetchRequestsFromDB,
    refreshRequests
  }
}
