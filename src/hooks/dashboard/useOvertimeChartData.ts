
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
      const data = getOvertimeTrend();
      console.log("Trend data:", data);
      return data;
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
