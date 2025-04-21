import { useOvertime } from "@/contexts/overtime/useOvertime"
import { useMemo } from "react"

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
    loading
  } = useOvertime()
  
  const productivityMetrics = useMemo(() => {
    try {
      return getProductivityMetrics()
    } catch {
      return []
    }
  }, [getProductivityMetrics]);
  
  const departmentComparison = useMemo(() => {
    try {
      return getDepartmentComparison()
    } catch {
      return []
    }
  }, [getDepartmentComparison]);
  
  const shiftOvertimeTrends = useMemo(() => {
    try {
      return getShiftOvertimeTrends()
    } catch {
      return []
    }
  }, [getShiftOvertimeTrends]);
  
  const residencyData = useMemo(() => {
    try {
      return getResidencyData()
    } catch {
      return []
    }
  }, [getResidencyData]);
  
  return {
    loading,
    productivityMetrics,
    departmentComparison,
    shiftOvertimeTrends,
    residencyData
  }
}
