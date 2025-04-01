
import { Badge } from "@/components/ui/badge"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"

// Mock data for employee overtime history
const overtimeHistory = [
  {
    id: "OT-001",
    date: "2025-03-29",
    hours: 4.5,
    reason: "Production deadline",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-28",
  },
  {
    id: "OT-015",
    date: "2025-03-22",
    hours: 3,
    reason: "Inventory count",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-21",
  },
  {
    id: "OT-023",
    date: "2025-03-15",
    hours: 2.5,
    reason: "Equipment maintenance",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-14",
  },
  {
    id: "OT-037",
    date: "2025-03-08",
    hours: 5,
    reason: "Special order processing",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-07",
  },
  {
    id: "OT-042",
    date: "2025-03-01",
    hours: 3.5,
    reason: "Month-end reporting",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-02-28",
  },
  {
    id: "OT-056",
    date: "2025-02-22",
    hours: 2,
    reason: "Training new employees",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-02-21",
  },
  {
    id: "OT-064",
    date: "2025-02-15",
    hours: 4,
    reason: "System upgrade",
    status: "approved",
    approvedBy: "Sarah Williams",
    approvedDate: "2025-02-14",
  }
]

export function OvertimeList() {
  return (
    <div className="border rounded-md">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request ID</TableHead>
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
                <TableCell>{record.id}</TableCell>
                <TableCell>{record.date}</TableCell>
                <TableCell>{record.hours}</TableCell>
                <TableCell>{record.reason}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-black text-white">
                    {record.status}
                  </Badge>
                </TableCell>
                <TableCell>{record.approvedBy}</TableCell>
                <TableCell>{record.approvedDate}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
