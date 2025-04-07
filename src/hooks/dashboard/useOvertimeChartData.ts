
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
      return getOvertimeByDepartment()
    } catch (error) {
      console.error("Error getting overtime by department")
      toast.error("Failed to load department data")
      return []
    }
  }, [getOvertimeByDepartment]);
  
  const trendData = useMemo(() => {
    try {
      return getOvertimeTrend()
    } catch (error) {
      console.error("Error getting overtime trends")
      toast.error("Failed to load overtime trend data")
      return []
    }
  }, [getOvertimeTrend]);
  
  return {
    loading,
    error,
    departmentData,
    trendData
  }
}
