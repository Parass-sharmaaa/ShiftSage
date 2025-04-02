
import { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { User } from "@/types"
import { EmployeeOvertimeHistory } from "../EmployeeOvertimeHistory"

interface EmployeeSelectProps {
  departmentEmployees: User[]
  selectedEmployeeId: string
  onEmployeeSelect: (employeeId: string, employeeName: string) => void
}

export function EmployeeSelect({
  departmentEmployees,
  selectedEmployeeId,
  onEmployeeSelect
}: EmployeeSelectProps) {
  
  const handleEmployeeSelect = (employeeId: string) => {
    // Find the employee's name from the department employees array
    const employee = departmentEmployees.find(emp => emp.id === employeeId)
    if (employee) {
      onEmployeeSelect(employeeId, employee.name)
    }
  }
  
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="employee">Employee</Label>
        <Select 
          value={selectedEmployeeId} 
          onValueChange={handleEmployeeSelect}
          required
        >
          <SelectTrigger id="employee">
            <SelectValue placeholder="Select employee" />
          </SelectTrigger>
          <SelectContent>
            {departmentEmployees.map((employee) => (
              <SelectItem key={employee.id} value={employee.id}>
                {employee.name} - {employee.position}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {selectedEmployeeId && (
        <EmployeeOvertimeHistory employeeId={selectedEmployeeId} />
      )}
    </div>
  )
}
