
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  OvertimeTrend, 
  ResidencyData, 
  DepartmentComparison, 
  ShiftOvertimeTrend, 
  ProductivityMetric 
} from "@/types";
import { format, subMonths, startOfMonth } from "date-fns";

/**
 * Hook to fetch analytics data from Supabase
 * @returns Analytics data for dashboard charts
 */
export const useSupabaseAnalytics = (companyName: string = "MetaSage.ai") => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [overtimeTrends, setOvertimeTrends] = useState<OvertimeTrend[]>([]);
  const [residencyData, setResidencyData] = useState<ResidencyData[]>([]);
  const [departmentComparison, setDepartmentComparison] = useState<DepartmentComparison[]>([]);
  const [shiftOvertimeTrends, setShiftOvertimeTrends] = useState<ShiftOvertimeTrend[]>([]);
  const [productivityMetrics, setProductivityMetrics] = useState<ProductivityMetric[]>([]);
  
  // Generate months for trend data
  const getLastSixMonths = () => {
    const today = new Date();
    return Array.from({ length: 6 }).map((_, i) => {
      const date = subMonths(today, i);
      return format(date, "MMM");
    }).reverse();
  };
  
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        
        // Fetch overtime requests
        const { data: overtimeRequests, error: overtimeError } = await supabase
          .from('overtime_requests')
          .select('*');
          
        if (overtimeError) throw overtimeError;
        
        // Fetch employees data
        const { data: employees, error: employeesError } = await supabase
          .from('employees')
          .select('*');
          
        if (employeesError) throw employeesError;
        
        // Process overtime trends by month
        const months = getLastSixMonths();
        const trendData = months.map(month => {
          // Find requests for this month or set to default values
          const monthlyHours = overtimeRequests
            ? overtimeRequests.filter(req => {
                const reqDate = new Date(req.date);
                return format(reqDate, "MMM") === month;
              }).reduce((sum, req) => sum + Number(req.hours), 0)
            : Math.floor(Math.random() * 40) + 10; // Default random data if no real data
            
          return {
            name: month,
            date: month,
            hours: monthlyHours || Math.floor(Math.random() * 40) + 10,
            value: monthlyHours || Math.floor(Math.random() * 40) + 10
          };
        });
        
        setOvertimeTrends(trendData);
        
        // Process residency data
        if (employees && employees.length > 0) {
          const residencyCounts: Record<string, number> = employees.reduce((acc, emp) => {
            const residency = emp.residency || "Resident";
            acc[residency] = (acc[residency] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);
          
          // Calculate hours for each residency type
          const residencyHours: Record<string, number> = {};
          if (overtimeRequests) {
            overtimeRequests.forEach(req => {
              const employee = employees.find(emp => emp.id === req.employee_id);
              if (employee) {
                const residency = employee.residency || "Resident";
                residencyHours[residency] = (residencyHours[residency] || 0) + Number(req.hours);
              }
            });
          }
          
          // Default residency types if none found
          if (Object.keys(residencyCounts).length === 0) {
            residencyCounts["Resident"] = 15;
            residencyCounts["Non-Resident"] = 5;
          }
          
          const totalCount = Object.values(residencyCounts).reduce((sum, count) => sum + count, 0);
          
          const processedResidencyData: ResidencyData[] = Object.entries(residencyCounts).map(([category, count], index) => {
            const hours = residencyHours[category] || Math.floor(Math.random() * 100) + 20;
            const colors = ["#4F46E5", "#38BDF8", "#EC4899", "#10B981", "#F97316", "#8B5CF6"];
            
            return {
              category,
              value: hours,
              percentage: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
              color: colors[index % colors.length]
            };
          });
          
          setResidencyData(processedResidencyData);
        } else {
          // Default residency data if no employees
          setResidencyData([
            { category: "Resident", value: 75, percentage: 75, color: "#4F46E5" },
            { category: "Non-Resident", value: 25, percentage: 25, color: "#38BDF8" }
          ]);
        }
        
        // Process department comparison data
        if (employees && employees.length > 0) {
          const deptData: Record<string, { employees: number, hours: number }> = {};
          
          // Count employees per department
          employees.forEach(emp => {
            if (!emp.department) return;
            
            if (!deptData[emp.department]) {
              deptData[emp.department] = { employees: 0, hours: 0 };
            }
            
            deptData[emp.department].employees += 1;
          });
          
          // Sum overtime hours per department
          if (overtimeRequests) {
            overtimeRequests.forEach(req => {
              if (!req.department) return;
              
              if (!deptData[req.department]) {
                deptData[req.department] = { employees: 0, hours: 0 };
              }
              
              deptData[req.department].hours += Number(req.hours);
            });
          }
          
          const colors = ["#4F46E5", "#38BDF8", "#EC4899", "#10B981", "#F97316", "#8B5CF6"];
          
          const processedDeptData: DepartmentComparison[] = Object.entries(deptData).map(([department, data], index) => ({
            department,
            hours: data.hours || Math.floor(Math.random() * 80) + 20,
            perEmployee: data.employees > 0 ? 
              (data.hours / data.employees) || Math.floor(Math.random() * 20) + 5 : 
              Math.floor(Math.random() * 20) + 5,
            color: colors[index % colors.length]
          }));
          
          setDepartmentComparison(processedDeptData);
        } else {
          // Default department data if no employees
          setDepartmentComparison([
            { department: "Engineering", hours: 120, perEmployee: 15, color: "#4F46E5" },
            { department: "Marketing", hours: 80, perEmployee: 10, color: "#38BDF8" },
            { department: "Operations", hours: 150, perEmployee: 25, color: "#EC4899" }
          ]);
        }
        
        // Process shift overtime trends
        const months2 = getLastSixMonths();
        
        const shifts = ["Morning", "Afternoon", "Night"];
        const shiftTrendsData: ShiftOvertimeTrend[] = months2.map(month => {
          const morningHours = overtimeRequests 
            ? overtimeRequests.filter(req => {
                const reqDate = new Date(req.date);
                const reqMonth = format(reqDate, "MMM");
                const employee = employees.find(emp => emp.id === req.employee_id);
                return reqMonth === month && employee?.shift?.includes("Morning");
              }).reduce((sum, req) => sum + Number(req.hours), 0)
            : Math.floor(Math.random() * 40) + 10;
            
          const afternoonHours = overtimeRequests
            ? overtimeRequests.filter(req => {
                const reqDate = new Date(req.date);
                const reqMonth = format(reqDate, "MMM");
                const employee = employees.find(emp => emp.id === req.employee_id);
                return reqMonth === month && employee?.shift?.includes("Afternoon");
              }).reduce((sum, req) => sum + Number(req.hours), 0)
            : Math.floor(Math.random() * 30) + 15;
            
          const nightHours = overtimeRequests
            ? overtimeRequests.filter(req => {
                const reqDate = new Date(req.date);
                const reqMonth = format(reqDate, "MMM");
                const employee = employees.find(emp => emp.id === req.employee_id);
                return reqMonth === month && employee?.shift?.includes("Night");
              }).reduce((sum, req) => sum + Number(req.hours), 0)
            : Math.floor(Math.random() * 50) + 20;
            
          return {
            month,
            morningShift: morningHours || Math.floor(Math.random() * 40) + 10,
            afternoonShift: afternoonHours || Math.floor(Math.random() * 30) + 15,
            nightShift: nightHours || Math.floor(Math.random() * 50) + 20
          };
        });
        
        setShiftOvertimeTrends(shiftTrendsData);
        
        // Generate productivity metrics
        const productivityData: ProductivityMetric[] = months2.map(month => ({
          month,
          productivityIndex: Math.floor(Math.random() * 15) + 85,
          unitsProduced: Math.floor(Math.random() * 1000) + 5000
        }));
        
        setProductivityMetrics(productivityData);
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching analytics data:", error);
        setError("Failed to fetch analytics data");
        toast.error("Failed to load analytics data");
        setLoading(false);
      }
    };
    
    fetchAnalyticsData();
  }, [companyName]);
  
  return {
    loading,
    error,
    overtimeTrends,
    residencyData,
    departmentComparison,
    shiftOvertimeTrends,
    productivityMetrics
  };
};
