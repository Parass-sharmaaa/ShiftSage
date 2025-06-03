import { supabase } from '@/integrations/supabase/client'
import { OvertimeRequest } from '@/types'

// Define a reason structure
interface OvertimeReason {
  main_title: string;
  reason: string | null;
}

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
        .select(`
          *,
          overtime_reasons!justification(
            main_title,
            reason
          )
        `)
        .order('submitted_at', { ascending: false })
      
      if (error) {
        return
      }
      
      if (data) {
        // Transform data to include justification_text
        const transformedData = data.map(request => ({
          ...request,
          justification_text: (() => {
            // Extract justification text - prioritize reason column
            if (request.overtime_reasons) {
              if (Array.isArray(request.overtime_reasons) && request.overtime_reasons.length > 0) {
                // Handle array format (inner join)
                return request.overtime_reasons[0].reason || request.overtime_reasons[0].main_title || 'Unknown reason';
              } else if (typeof request.overtime_reasons === 'object' && request.overtime_reasons !== null) {
                // Handle object format (regular join)
                const reasonObj = request.overtime_reasons as OvertimeReason;
                return reasonObj.reason || reasonObj.main_title || 'Unknown reason';
              }
            }
            return 'Unknown reason';
          })()
        }))
        setOvertimeRequests(transformedData)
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
