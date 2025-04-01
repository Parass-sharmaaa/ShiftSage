
import { Badge } from "@/components/ui/badge"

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
  },
]

export function OvertimeTabContent() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-medium">Overtime Records</h3>
        <p className="text-sm text-muted-foreground">Showing {overtimeHistory.length} records</p>
      </div>
      
      <div className="border rounded-md">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 text-sm font-medium">Request ID</th>
                <th className="text-left p-3 text-sm font-medium">Date</th>
                <th className="text-left p-3 text-sm font-medium">Hours</th>
                <th className="text-left p-3 text-sm font-medium">Reason</th>
                <th className="text-left p-3 text-sm font-medium">Status</th>
                <th className="text-left p-3 text-sm font-medium">Approved By</th>
                <th className="text-left p-3 text-sm font-medium">Approved Date</th>
              </tr>
            </thead>
            <tbody>
              {overtimeHistory.map((record) => (
                <tr key={record.id} className="border-b">
                  <td className="p-3">{record.id}</td>
                  <td className="p-3">{record.date}</td>
                  <td className="p-3">{record.hours}</td>
                  <td className="p-3">{record.reason}</td>
                  <td className="p-3">
                    <Badge variant="outline" className="bg-black text-white">
                      {record.status}
                    </Badge>
                  </td>
                  <td className="p-3">{record.approvedBy}</td>
                  <td className="p-3">{record.approvedDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
