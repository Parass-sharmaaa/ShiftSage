
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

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

interface OvertimeTableProps {
  data: OvertimeRecord[];
}

export function OvertimeTable({ data }: OvertimeTableProps) {
  // Format date from ISO to readable format
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (error) {
      return dateString;
    }
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <Badge className="bg-green-500 hover:bg-green-600 text-white">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'pending':
        return <Badge variant="outline">Pending</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Hours</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Approver</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((record) => (
            <TableRow key={record.id}>
              <TableCell className="font-medium">
                {formatDate(record.date)}
              </TableCell>
              <TableCell>{record.hours}</TableCell>
              <TableCell className="max-w-[200px] truncate" title={record.justification || record.reason}>
                {record.justification || record.reason || "—"}
              </TableCell>
              <TableCell>{getStatusBadge(record.status)}</TableCell>
              <TableCell>{record.approver_name || "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
