
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { EmployeeOvertimeHour } from "@/types/supabase";

interface OvertimeRecord {
  id: string;
  date: string;
  hours: number;
  reason: string;
  status: string;
  approvedBy?: string;
  approvedDate?: string;
}

export function OvertimeList({ employeeId }: { employeeId?: string }) {
  const [overtimeHistory, setOvertimeHistory] = useState<OvertimeRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchOvertimeData() {
      try {
        setIsLoading(true);
        
        const query = supabase
          .from('employee_overtime_hours')
          .select(`
            id,
            employee_id,
            date,
            hours,
            reason,
            created_at,
            updated_at
          `) as any;
          
        // If employeeId is provided, filter by that employee
        if (employeeId) {
          query.eq('employee_id', employeeId);
        }
        
        const { data, error } = await query;
        
        if (error) throw error;
        
        // Format the data for display
        const formattedData = (data as EmployeeOvertimeHour[]).map(record => ({
          id: record.id,
          date: record.date,
          hours: record.hours,
          reason: record.reason || "Not specified",
          status: "approved", // These are recorded overtime hours
          approvedBy: "System", // Since these are from the hours table
          approvedDate: record.created_at
        }));
        
        setOvertimeHistory(formattedData);
      } catch (error) {
        console.error('Error fetching overtime data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchOvertimeData();
  }, [employeeId]);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'yyyy-MM-dd');
    } catch {
      return dateString;
    }
  };

  // Show loading or empty state if needed
  if (isLoading) {
    return <div className="p-4 text-center">Loading overtime records...</div>;
  }
  
  if (overtimeHistory.length === 0) {
    return <div className="p-4 text-center">No overtime records found.</div>;
  }

  return (
    <div className="border rounded-md">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Record ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Approved By</TableHead>
              <TableHead>Approved Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {overtimeHistory.map((record) => (
              <TableRow key={record.id}>
                <TableCell>{record.id.substring(0, 8)}...</TableCell>
                <TableCell>{formatDate(record.date)}</TableCell>
                <TableCell>{record.hours}</TableCell>
                <TableCell>{record.reason}</TableCell>
                <TableCell>
                  <Badge className="bg-green-500 text-white">
                    {record.status}
                  </Badge>
                </TableCell>
                <TableCell>{record.approvedBy || "—"}</TableCell>
                <TableCell>{record.approvedDate ? formatDate(record.approvedDate) : "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
