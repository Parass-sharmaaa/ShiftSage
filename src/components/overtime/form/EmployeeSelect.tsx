
import { memo } from "react"
import { Label } from "@/components/ui/label"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { User } from "@/types"
import { User as UserIcon } from "lucide-react"

interface EmployeeSelectProps {
  employees: User[]
  selectedEmployeeId: string
  onEmployeeSelect: (employeeId: string, employeeName: string) => void
  isManager?: boolean
}

export const EmployeeSelect = memo(function EmployeeSelect({
  employees,
  selectedEmployeeId,
  onEmployeeSelect,
  isManager = false
}: EmployeeSelectProps) {
  
  const handleEmployeeSelect = (employeeId: string) => {
    // Find the employee's name from the employees array
    const employee = employees.find(emp => emp.id === employeeId)
    if (employee) {
      onEmployeeSelect(employeeId, employee.name)
    }
  }
  
  return (
    <div className="space-y-2">
      <Label htmlFor="employee">
        {isManager ? "Select Employee" : "Employee"}
      </Label>
      <Select 
        value={selectedEmployeeId} 
        onValueChange={handleEmployeeSelect}
        required
      >
        <SelectTrigger id="employee">
          <SelectValue placeholder="Select employee" />
        </SelectTrigger>
        <SelectContent>
          {employees.map((employee) => (
            <SelectItem key={employee.id} value={employee.id}>
              <div className="flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-muted-foreground" />
                <span>{employee.name} - {employee.position || employee.department || ''}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
});
