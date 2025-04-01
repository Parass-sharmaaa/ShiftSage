
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Tabs, 
  TabsList, 
  TabsTrigger, 
  TabsContent 
} from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon, Filter } from "lucide-react"
import { format as formatDate } from "date-fns"
import { cn } from "@/lib/utils"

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

interface OvertimeHistoryProps {
  employee: {
    id: string
    name: string
    email: string
    department: string
    position: string
  }
  onClose: () => void
}

export function OvertimeHistory({ employee, onClose }: OvertimeHistoryProps) {
  const [startDate, setStartDate] = useState<Date | undefined>(undefined)
  const [endDate, setEndDate] = useState<Date | undefined>(undefined)
  const [view, setView] = useState("list")

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Overtime History</h2>
        <p className="text-muted-foreground">View overtime records for {employee.name}</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-start">
        <div className="flex flex-col w-full md:w-auto md:flex-row gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start text-left font-normal",
                  !startDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {startDate ? (
                  formatDate(startDate, "PPP")
                ) : (
                  <span>Start Date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={startDate}
                onSelect={setStartDate}
                initialFocus
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start text-left font-normal",
                  !endDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {endDate ? (
                  formatDate(endDate, "PPP")
                ) : (
                  <span>End Date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={setEndDate}
                initialFocus
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="relative flex-grow">
          <Input
            placeholder="Filter records..."
            className="w-full pl-3 pr-10"
          />
          <Filter className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
        </div>
      </div>

      <Tabs defaultValue="list" value={view} onValueChange={setView}>
        <TabsList className="grid grid-cols-3 w-full md:w-auto">
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
        </TabsList>
        
        <TabsContent value="list">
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
        </TabsContent>
        
        <TabsContent value="charts">
          <div className="p-4 border rounded-md min-h-[300px] flex items-center justify-center">
            <p className="text-muted-foreground">Chart view would display here</p>
          </div>
        </TabsContent>
        
        <TabsContent value="summary">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Total Hours</h3>
              <p className="text-sm text-muted-foreground">All time</p>
              <p className="text-3xl font-bold mt-2">24.5 hours</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Monthly Average</h3>
              <p className="text-sm text-muted-foreground">Last 3 months</p>
              <p className="text-3xl font-bold mt-2">8.2 hours</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Approval Rate</h3>
              <p className="text-sm text-muted-foreground">Approved/Total</p>
              <p className="text-3xl font-bold mt-2">100%</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="flex justify-end gap-2 mt-4">
        <Button variant="outline" onClick={onClose}>Close</Button>
      </div>
    </div>
  )
}
