
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { overtimeHistory } from "./data/overtimeData"

interface OvertimeRecord {
  id: string
  date: string
  hours: number
  reason: string
  status: string
  approvedBy: string
  approvedDate: string
}

export function OvertimeTable() {
  return (
    <div className="border rounded-md">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="text-left p-3 text-sm font-medium">Request ID</TableHead>
              <TableHead className="text-left p-3 text-sm font-medium">Date</TableHead>
              <TableHead className="text-left p-3 text-sm font-medium">Hours</TableHead>
              <TableHead className="text-left p-3 text-sm font-medium">Reason</TableHead>
              <TableHead className="text-left p-3 text-sm font-medium">Status</TableHead>
              <TableHead className="text-left p-3 text-sm font-medium">Approved By</TableHead>
              <TableHead className="text-left p-3 text-sm font-medium">Approved Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {overtimeHistory.map((record: OvertimeRecord) => (
              <TableRow key={record.id} className="border-b">
                <TableCell className="p-3">{record.id}</TableCell>
                <TableCell className="p-3">{record.date}</TableCell>
                <TableCell className="p-3">{record.hours}</TableCell>
                <TableCell className="p-3">{record.reason}</TableCell>
                <TableCell className="p-3">
                  <Badge variant="outline" className="bg-black text-white">
                    {record.status}
                  </Badge>
                </TableCell>
                <TableCell className="p-3">{record.approvedBy}</TableCell>
                <TableCell className="p-3">{record.approvedDate}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
