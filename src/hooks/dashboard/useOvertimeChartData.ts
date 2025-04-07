
import { useOvertime } from "@/contexts/overtime"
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
    loading,
    error
  } = useOvertime()
  
  // Memoize expensive calculations
  const departmentData = useMemo(() => {
    try {
      const data = getOvertimeByDepartment();
      console.log("Department data:", data);
      return data;
    } catch (error) {
      console.error("Error getting overtime by department:", error);
      toast.error("Failed to load department data");
      return [];
    }
  }, [getOvertimeByDepartment]);
  
  const trendData = useMemo(() => {
    try {
      // Log detailed information about the trend data
      const data = getOvertimeTrend();
      console.log("Raw overtime trend data:", data);
      
      // Validate the data structure
      if (!Array.isArray(data)) {
        console.error("Overtime trend data is not an array:", data);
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
      
      if (formattedData.length === 0) {
        console.log("Overtime trend data array is empty");
      } else {
        // Log sample item structure
        console.log("Formatted trend data:", JSON.stringify(formattedData, null, 2));
      }
      
      return formattedData;
    } catch (error) {
      console.error("Error getting overtime trends:", error);
      toast.error("Failed to load overtime trend data");
      return [];
    }
  }, [getOvertimeTrend]);
  
  return {
    loading,
    error,
    departmentData,
    trendData
  }
}
