
import { useState, useEffect } from "react";
import { OvertimeHeader } from "./OvertimeHeader";
import { OvertimeTable } from "./OvertimeTable";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { FileQuestion } from "lucide-react";

interface OvertimeRecord {
  id: string;
  date: string;
  hours: number;
  status: string;
  justification?: string;
  reason?: string;
  approver_name?: string;
  approver_comment?: string;
}

export function OvertimeTabContent({ employeeId }: { employeeId?: string }) {
  const [overtimeHistory, setOvertimeHistory] = useState<OvertimeRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    async function fetchOvertimeData() {
      if (!employeeId) {
        setIsLoading(false);
        return;
      }
      
      try {
        setIsLoading(true);
        
        // Fetch both recorded overtime hours and overtime requests
        const [hoursResult, requestsResult] = await Promise.all([
          // Fetch recorded overtime hours
          supabase
            .from('employee_overtime_hours')
            .select('id, date, hours, reason, created_at, updated_at')
            .eq('employee_id', employeeId),
            
          // Fetch overtime requests
          supabase
            .from('overtime_requests')
            .select('id, date, hours, justification, status, approver_name, approver_comment')
            .eq('employee_id', employeeId)
        ]);
        
        if (hoursResult.error) throw hoursResult.error;
        if (requestsResult.error) throw requestsResult.error;
        
        // Format recorded overtime hours
        const hoursData = hoursResult.data?.map(record => ({
          id: record.id,
          date: record.date,
          hours: record.hours,
          status: 'approved', // Recorded hours are considered approved
          reason: record.reason
        })) || [];
        
        // Format overtime requests
        const requestsData = requestsResult.data?.map(record => ({
          id: record.id,
          date: record.date,
          hours: record.hours,
          status: record.status,
          justification: record.justification,
          approver_name: record.approver_name,
          approver_comment: record.approver_comment
        })) || [];
        
        // Combine both datasets and sort by date (newest first)
        const combinedData = [...hoursData, ...requestsData].sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        
        setOvertimeHistory(combinedData);
        console.log(`Loaded ${combinedData.length} overtime records for employee ${employeeId}`);
      } catch (error) {
        console.error('Error loading overtime history:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchOvertimeData();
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
