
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
            status,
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
          status: record.status || "Submitted", // Use new status field
          approvedBy: record.approver_id || "Not approved yet",
          approvedDate: record.updated_at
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

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-500 text-white';
      case 'rejected':
        return 'bg-red-500 text-white';
      case 'submitted':
        return 'bg-yellow-500 text-white';
      default:
        return 'bg-blue-500 text-white';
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
                  <Badge className={getStatusColor(record.status)}>
                    {record.status}
                  </Badge>
                </TableCell>
                <TableCell>{record.status === 'Approved' ? record.approvedBy : "—"}</TableCell>
                <TableCell>{record.status === 'Approved' && record.approvedDate ? formatDate(record.approvedDate) : "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
