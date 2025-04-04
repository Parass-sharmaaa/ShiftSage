
import { memo } from "react"
import { Shift, User } from "@/types"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { EmployeeSelect } from "./EmployeeSelect"
import { ShiftSelection } from "./ShiftSelection"
import { JustificationInput } from "./JustificationInput"
import { OvertimeStats } from "./OvertimeStats"
import { OvertimeFormActions } from "./OvertimeFormActions"

interface FormContentProps {
  user: User | null
  employees: User[]
  shifts: Shift[]
  selectedEmployeeId: string
  selectedEmployeeName: string
  date: string
  selectedShift: string
  hours: string
  justification: string
  isLoading: boolean
  requiresSuperAdminApproval: boolean
  onEmployeeSelect: (employeeId: string, employeeName: string) => void
  onDateChange: (date: string) => void
  onShiftSelect: (shiftId: string) => void
  onHoursChange: (hours: string) => void
  onJustificationChange: (justification: string) => void
  onCancel: () => void
  onSubmit: (e: React.FormEvent) => void
}

export const FormContent = memo(function FormContent({
  user,
  employees,
  shifts,
  selectedEmployeeId,
  selectedEmployeeName,
  date,
  selectedShift,
  hours,
  justification,
  isLoading,
  requiresSuperAdminApproval,
  onEmployeeSelect,
  onDateChange,
  onShiftSelect,
  onHoursChange,
  onJustificationChange,
  onCancel,
  onSubmit
}: FormContentProps) {
  return (
    <form onSubmit={onSubmit}>
      <div className="space-y-4">
        <EmployeeSelect 
          employees={employees}
          selectedEmployeeId={selectedEmployeeId}
          onEmployeeSelect={onEmployeeSelect}
          isManager={user?.role === 'department_head'}
        />
        
        {selectedEmployeeId && (
          <OvertimeStats employeeId={selectedEmployeeId} />
        )}
        
        <div className="flex gap-4">
          <div className="space-y-2 flex-1">
            <label htmlFor="date" className="text-sm font-medium">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
          
          <ShiftSelection 
            shifts={shifts}
            selectedShift={selectedShift}
            onShiftSelect={onShiftSelect}
            className="flex-1"
          />
        </div>
        
        <JustificationInput
          justification={justification}
          onJustificationChange={onJustificationChange}
        />
        
        {requiresSuperAdminApproval && (
          <Alert variant="destructive" className="mt-4 bg-amber-50 text-amber-800 border-amber-200">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              This request will be sent to the Super Admin for approval as it exceeds 104 overtime hours for the current month.
            </AlertDescription>
          </Alert>
        )}
      </div>
      
      <div className="mt-6 flex justify-end gap-2">
        <OvertimeFormActions
          isLoading={isLoading}
          onCancel={onCancel}
        />
      </div>
    </form>
  )
});
