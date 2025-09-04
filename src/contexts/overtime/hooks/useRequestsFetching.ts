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
      // Use pagination to fetch all data, not just 1000 rows
      const baseQuery = supabase
        .from('overtime_requests')
        .select(`
          *,
          employees!overtime_requests_employee_id_fkey(first_name, last_name, department, company_id),
          overtime_reasons!justification(main_title, reason)
        `)
        .order('date', { ascending: false });
      
      // Fetch all data in chunks to bypass 1000 row limit
      const allData: any[] = [];
      let offset = 0;
      const chunkSize = 1000;
      
      while (true) {
        const { data: chunkData, error: chunkError } = await baseQuery.range(offset, offset + chunkSize - 1);
        
        if (chunkError) {
          return;
        }
        
        if (!chunkData || chunkData.length === 0) {
          break; // No more data to fetch
        }
        
        allData.push(...chunkData);
        
        if (chunkData.length < chunkSize) {
          break; // Last chunk, we've got all data
        }
        
        offset += chunkSize;
      }
      
      const data = allData;
      
      if (data) {
        // Transform data to include justification_text
        const transformedData = data.map(request => ({
          ...request,
                  justification_text: (() => {
          // Extract justification text - prioritize main_title column
          if (request.overtime_reasons) {
            if (Array.isArray(request.overtime_reasons) && request.overtime_reasons.length > 0) {
              // Handle array format (inner join)
              return request.overtime_reasons[0].main_title || request.overtime_reasons[0].reason || 'Unknown reason';
            } else if (typeof request.overtime_reasons === 'object' && request.overtime_reasons !== null) {
              // Handle object format (regular join)
              const reasonObj = request.overtime_reasons as OvertimeReason;
              return reasonObj.main_title || reasonObj.reason || 'Unknown reason';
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
