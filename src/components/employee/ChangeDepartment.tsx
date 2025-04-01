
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

const departments = [
  'Production',
  'Operations',
  'IT',
  'HR',
  'Finance',
  'Logistics',
  'Customer Service',
  'Warehouse',
  'Assembly',
  'Packaging',
  'Quality',
  'Research'
]

interface ChangeDepartmentProps {
  employee: {
    id: string
    name: string
    department: string
  }
  onSave: (id: string, newDepartment: string, reason: string) => void
  onCancel: () => void
}

export function ChangeDepartment({ employee, onSave, onCancel }: ChangeDepartmentProps) {
  const [newDepartment, setNewDepartment] = useState(employee.department)
  const [reason, setReason] = useState("")
  
  const handleSubmit = () => {
    if (newDepartment === employee.department) {
      return
    }
    
    onSave(employee.id, newDepartment, reason)
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Change Department</h2>
        <p className="text-muted-foreground">Move {employee.name} to a different department</p>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Current Department</Label>
          <div className="p-2 border rounded-md bg-muted">
            {employee.department}
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="new-department">New Department</Label>
          <Select value={newDepartment} onValueChange={setNewDepartment}>
            <SelectTrigger>
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map(dept => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="reason">Reason for Change</Label>
          <Textarea 
            id="reason"
            placeholder="Provide a reason for this department change"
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
          disabled={newDepartment === employee.department || !reason.trim()}
        >
          Change Department
        </Button>
      </div>
    </div>
  )
}
