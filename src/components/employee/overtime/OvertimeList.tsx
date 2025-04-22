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
import { OvertimeRequest } from "@/types/supabase-types";

interface OvertimeRecord {
  id: string;
  date: string;
  hours: number;
  justification: string;
  status: string;
  startTime?: string | null;
  endTime?: string | null;
  approverName?: string | null;
  approverComment?: string | null;
  submittedAt: string;
  updatedAt?: string | null;
}

// Define props for OvertimeList
interface OvertimeListProps {
  employeeId?: string;
  startDate?: Date;
  endDate?: Date;
  searchQuery?: string;
}

export function OvertimeList({ employeeId, startDate, endDate, searchQuery }: OvertimeListProps) {
  const [overtimeHistory, setOvertimeHistory] = useState<OvertimeRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filteredHistory, setFilteredHistory] = useState<OvertimeRecord[]>([]);

  useEffect(() => {
    async function fetchOvertimeData() {
      try {
        setIsLoading(true);
        
        let query = supabase
          .from('overtime_requests')
          .select(`
            id,
            employee_id,
            employee_name,
            department,
            date,
            hours,
            justification,
            start_time,
            end_time,
            status,
            submitted_at,
            updated_at,
            approver_name,
            approver_comment
          `);
          
        // If employeeId is provided, filter by that employee
        if (employeeId) {
          query = query.eq('employee_id', employeeId);
        }

        // Filter by date range if provided
        if (startDate) {
          query = query.gte('date', format(startDate, 'yyyy-MM-dd'));
        }
        if (endDate) {
          query = query.lte('date', format(endDate, 'yyyy-MM-dd'));
        }
        
        // Order by date
        query = query.order('date', { ascending: false });

        const { data, error } = await query;
        
        if (error) throw error;
        
        const mappedData = data?.map((record: OvertimeRequest) => ({
          id: record.id,
          date: record.date,
          hours: record.hours,
          justification: record.justification,
          status: record.status,
          startTime: record.start_time,
          endTime: record.end_time,
          approverName: record.approver_name,
          approverComment: record.approver_comment,
          submittedAt: record.submitted_at,
          updatedAt: record.updated_at
        })) || [];
        setOvertimeHistory(mappedData);
        setFilteredHistory(mappedData);
      } catch (error) {
        console.error('Error fetching overtime history:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchOvertimeData();

    // Setup realtime subscription for overtime requests
    const channel = supabase
      .channel(`overtime-list-${employeeId || 'all'}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'overtime_requests',
        ...(employeeId ? { filter: `employee_id=eq.${employeeId}` } : {})
      }, () => {
        fetchOvertimeData();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [employeeId, startDate, endDate]);

  // Apply search filter when searchQuery or fetched data changes
  useEffect(() => {
    if (!searchQuery) {
      setFilteredHistory(overtimeHistory); // If no search query, show all
      return; // Ensure nothing is returned from this branch
    }

    const lowerCaseQuery = searchQuery.toLowerCase();
    const filtered = overtimeHistory.filter(record => 
      record.justification.toLowerCase().includes(lowerCaseQuery) ||
      record.status.toLowerCase().includes(lowerCaseQuery) ||
      (record.approverName || '').toLowerCase().includes(lowerCaseQuery) ||
      (record.approverComment || '').toLowerCase().includes(lowerCaseQuery)
    );
    setFilteredHistory(filtered);
    // No return statement here either
  }, [searchQuery, overtimeHistory]);

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return <div>Loading overtime history...</div>;
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Hours</TableHead>
            <TableHead>Justification</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Approver</TableHead>
            <TableHead>Comments</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredHistory.map((record) => (
            <TableRow key={record.id}>
              <TableCell>{formatDate(record.date)}</TableCell>
              <TableCell>{record.hours}</TableCell>
              <TableCell>{record.justification}</TableCell>
              <TableCell>
                <Badge className={getStatusColor(record.status)}>
                  {record.status}
                </Badge>
              </TableCell>
              <TableCell>{record.approverName || '-'}</TableCell>
              <TableCell>{record.approverComment || '-'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
