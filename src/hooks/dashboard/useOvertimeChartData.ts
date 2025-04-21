import { useOvertime } from "@/contexts/overtime/useOvertime"
import { useMemo } from "react"
import { toast } from "sonner"

/**
 * Hook to fetch and prepare overtime chart data
 * @returns Chart data for overtime visualizations
 */
export const useOvertimeChartData = () => {
  const { 
    getOvertimeByDepartment,
    getOvertimeTrend,
    loading
  } = useOvertime()
  
  // Memoize expensive calculations
  const departmentData = useMemo(() => {
    try {
      return getOvertimeByDepartment();
    } catch {
      toast.error("Failed to load department data");
      return [];
    }
  }, [getOvertimeByDepartment]);
  
  const trendData = useMemo(() => {
    try {
      // Get overtime trend data
      const data = getOvertimeTrend();
      
      // Validate the data structure
      if (!Array.isArray(data)) {
        return [];
      }
      
      // Ensure data is in the correct format with date as a string (month abbreviation)
      const formattedData = data.map(item => {
        // Transform the data structure if needed
        return {
          ...item,
          date: typeof item.date === 'string' ? item.date : 
                (item.name ? item.name : 'Unknown'),
          hours: typeof item.hours === 'number' ? item.hours : 
                (typeof item.value === 'number' ? item.value : 0)
        };
      });
      
      return formattedData;
    } catch {
      toast.error("Failed to load overtime trend data");
      return [];
    }
  }, [getOvertimeTrend]);
  
  return {
    loading,
    departmentData,
    trendData
  }
}
