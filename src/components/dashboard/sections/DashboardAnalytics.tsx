
import { memo, useMemo } from "react"
import DepartmentComparisonChart from "@/components/analytics/DepartmentComparisonChart"
import ShiftOvertimeChart from "@/components/analytics/ShiftOvertimeChart"
import ResidencyPieChart from "@/components/analytics/ResidencyPieChart"
import ProductivityTrendsChart from "@/components/analytics/ProductivityTrendsChart"
import { DepartmentComparison, ShiftOvertimeTrend, ResidencyData, ProductivityMetric } from "@/types"
import { useSupabaseAnalytics } from "@/hooks/analytics/useSupabaseAnalytics"
import { Skeleton } from "@/components/ui/skeleton"

interface DashboardAnalyticsProps {
  loading: boolean
  departmentComparison: DepartmentComparison[]
  shiftOvertimeTrends: ShiftOvertimeTrend[]
  residencyData: ResidencyData[]
  productivityMetrics: ProductivityMetric[]
}

const DashboardAnalytics = memo(function DashboardAnalytics({
  loading: propLoading,
  departmentComparison: propDepartmentComparison,
  shiftOvertimeTrends: propShiftOvertimeTrends,
  residencyData: propResidencyData,
  productivityMetrics: propProductivityMetrics
}: DashboardAnalyticsProps) {
  // Fetch data directly from Supabase
  const {
    loading: supabaseLoading,
    error,
    departmentComparison: supabaseDepartmentComparison,
    shiftOvertimeTrends: supabaseShiftOvertimeTrends,
    residencyData: supabaseResidencyData,
    productivityMetrics: supabaseProductivityMetrics
  } = useSupabaseAnalytics();
  
  // Use Supabase data if available, otherwise fall back to props
  const departmentComparison = useMemo(() => 
    supabaseDepartmentComparison.length > 0 ? supabaseDepartmentComparison : propDepartmentComparison,
    [supabaseDepartmentComparison, propDepartmentComparison]
  );
  
  const shiftOvertimeTrends = useMemo(() => 
    supabaseShiftOvertimeTrends.length > 0 ? supabaseShiftOvertimeTrends : propShiftOvertimeTrends,
    [supabaseShiftOvertimeTrends, propShiftOvertimeTrends]
  );
  
  const residencyData = useMemo(() => 
    supabaseResidencyData.length > 0 ? supabaseResidencyData : propResidencyData,
    [supabaseResidencyData, propResidencyData]
  );
  
  const productivityMetrics = useMemo(() => 
    supabaseProductivityMetrics.length > 0 ? supabaseProductivityMetrics : propProductivityMetrics,
    [supabaseProductivityMetrics, propProductivityMetrics]
  );
  
  const isLoading = propLoading || supabaseLoading;

  if (error) {
    return (
      <div className="p-6 text-center">
        <p>Error loading analytics: {error}</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isLoading ? (
          <>
            <Skeleton className="h-[400px] w-full rounded-lg" />
            <Skeleton className="h-[400px] w-full rounded-lg" />
          </>
        ) : (
          <>
            <DepartmentComparisonChart data={departmentComparison} isLoading={isLoading} />
            <ProductivityTrendsChart data={productivityMetrics} />
          </>
        )}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isLoading ? (
          <>
            <Skeleton className="h-[400px] w-full rounded-lg" />
            <Skeleton className="h-[400px] w-full rounded-lg" />
          </>
        ) : (
          <>
            <ShiftOvertimeChart data={shiftOvertimeTrends} />
            <ResidencyPieChart data={residencyData} />
          </>
        )}
      </div>
    </div>
  )
});

export default DashboardAnalytics
