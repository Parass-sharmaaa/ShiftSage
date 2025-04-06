
import { memo } from "react"
import { Shift, User } from "@/types"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Clock } from "lucide-react"
import { EmployeeSelect } from "./EmployeeSelect"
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
  onTimeChange: (type: 'startTime' | 'endTime', value: string) => void
  startTime: string
  endTime: string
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
  onTimeChange,
  startTime,
  endTime,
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
        
        <div className="flex flex-col md:flex-row gap-4">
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
          
          <div className="space-y-2 flex-1">
            <label className="text-sm font-medium">Start Time</label>
            <div className="relative">
              <Clock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
              <input
                type="time"
                value={startTime}
                onChange={(e) => onTimeChange('startTime', e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 [color-scheme:light] dark:[color-scheme:dark]"
                required
              />
            </div>
          </div>
          
          <div className="space-y-2 flex-1">
            <label className="text-sm font-medium">End Time</label>
            <div className="relative">
              <Clock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
              <input
                type="time"
                value={endTime}
                onChange={(e) => onTimeChange('endTime', e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 [color-scheme:light] dark:[color-scheme:dark]"
                required
              />
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Hours</label>
          <input
            type="text"
            value={hours}
            onChange={(e) => onHoursChange(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            readOnly
          />
        </div>
        
        <JustificationInput
          justification={justification}
          onJustificationChange={onJustificationChange}
        />
        
        {requiresSuperAdminApproval && (
          <Alert variant="destructive" className="mt-4 bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800">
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
