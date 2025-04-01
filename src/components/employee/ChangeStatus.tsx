
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

const statuses = [
  'Active',
  'On Leave',
  'Terminated',
  'Suspended'
]

interface ChangeStatusProps {
  employee: {
    id: string
    name: string
    status?: string
  }
  onSave: (id: string, newStatus: string, reason: string) => void
  onCancel: () => void
}

export function ChangeStatus({ employee, onSave, onCancel }: ChangeStatusProps) {
  const currentStatus = employee.status || "Active"
  const [newStatus, setNewStatus] = useState(currentStatus)
  const [reason, setReason] = useState("")
  
  const handleSubmit = () => {
    if (newStatus === currentStatus) {
      return
    }
    
    onSave(employee.id, newStatus, reason)
  }

  const getStatusBadge = (status: string) => {
    switch(status.toLowerCase()) {
      case 'active':
        return <Badge className="bg-green-600">Active</Badge>
      case 'on leave':
        return <Badge className="bg-yellow-500">On Leave</Badge>
      case 'terminated':
        return <Badge className="bg-red-600">Terminated</Badge>
      case 'suspended':
        return <Badge className="bg-orange-500">Suspended</Badge>
      default:
        return <Badge className="bg-gray-500">{status}</Badge>
    }
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Change Employee Status</h2>
        <p className="text-muted-foreground">Update the status for {employee.name}</p>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Current Status</Label>
          <div className="p-2 border rounded-md">
            {getStatusBadge(currentStatus)}
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="new-status">New Status</Label>
          <Select value={newStatus} onValueChange={setNewStatus}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {statuses.map(status => (
                <SelectItem key={status} value={status}>{status}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="reason">Reason for Change</Label>
          <Textarea 
            id="reason"
            placeholder="Provide a reason for this status change"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
          />
        </div>
      </div>
      
      <div className="flex justify-end gap-2 mt-6">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button 
          onClick={handleSubmit} 
          disabled={newStatus === currentStatus || !reason.trim()}
        >
          Update Status
        </Button>
      </div>
    </div>
  )
}
