
import { useState, useEffect } from "react";
import { OvertimeHeader } from "./OvertimeHeader";
import { OvertimeTable } from "./OvertimeTable";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { FileQuestion } from "lucide-react";
import { EmployeeOvertimeHour } from "@/types/supabase";

export function OvertimeTabContent({ employeeId }: { employeeId?: string }) {
  const [overtimeHistory, setOvertimeHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    async function fetchOvertimeHistory() {
      if (!employeeId) {
        setIsLoading(false);
        return;
      }
      
      try {
        setIsLoading(true);
        
        // Fetch from the employee_overtime_hours table
        const { data, error } = await supabase
          .from('employee_overtime_hours')
          .select(`
            id,
            date,
            hours,
            reason,
            created_at,
            updated_at
          `)
          .eq('employee_id', employeeId)
          .order('date', { ascending: false }) as { data: EmployeeOvertimeHour[] | null, error: any };
        
        if (error) throw error;
        
        // Map to the expected format for the table
        const formattedData = data?.map(record => ({
          id: record.id,
          date: record.date,
          hours: record.hours,
          status: 'approved', // Since these are recorded overtime hours, they're considered approved
          reason: record.reason,
          created_at: record.created_at,
          updated_at: record.updated_at
        })) || [];
        
        setOvertimeHistory(formattedData);
        console.log(`Loaded ${formattedData.length} overtime records for employee ${employeeId}`);
      } catch (error) {
        console.error('Error loading overtime history:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchOvertimeHistory();
  }, [employeeId]);

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }
  
  if (!overtimeHistory.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <FileQuestion className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">No overtime history</h3>
        <p className="text-muted-foreground max-w-md">
          This employee has no overtime records yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <OvertimeHeader recordCount={overtimeHistory.length} />
      <OvertimeTable data={overtimeHistory} />
    </div>
  );
}
