
import { useOvertime } from "@/contexts/overtime"
import { useMemo } from "react"
import { toast } from "sonner"

/**
 * Hook to fetch and prepare analytics-specific data
 * @returns Analytics data for the dashboard
 */
export const useAnalyticsData = () => {
  const { 
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    loading,
    error
  } = useOvertime()
  
  const productivityMetrics = useMemo(() => {
    try {
      return getProductivityMetrics()
    } catch (error) {
      console.error("Error getting productivity metrics")
      return []
    }
  }, [getProductivityMetrics]);
  
  const departmentComparison = useMemo(() => {
    try {
      return getDepartmentComparison()
    } catch (error) {
      console.error("Error getting department comparison")
      return []
    }
  }, [getDepartmentComparison]);
  
  const shiftOvertimeTrends = useMemo(() => {
    try {
      return getShiftOvertimeTrends()
    } catch (error) {
      console.error("Error getting shift overtime trends")
      return []
    }
  }, [getShiftOvertimeTrends]);
  
  const residencyData = useMemo(() => {
    try {
      return getResidencyData()
    } catch (error) {
      console.error("Error getting residency data")
      return []
    }
  }, [getResidencyData]);
  
  return {
    loading,
    error,
    productivityMetrics,
    departmentComparison,
    shiftOvertimeTrends,
    residencyData
  }
}
