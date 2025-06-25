import { memo } from "react"
import type { User } from "@/types";
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Clock } from "lucide-react"
import { EmployeeSelect } from "./EmployeeSelect"
import { JustificationInput } from "./JustificationInput"
import { OvertimeStats } from "./OvertimeStats"
import { OvertimeFormActions } from "./OvertimeFormActions"
import { Skeleton } from "@/components/ui/skeleton"
import { CardSkeleton } from "@/components/ui/skeleton-list"

interface FormContentProps {
  user: User | null
  employees: User[]
  shifts: { id: string; name: string; startTime: string; endTime: string }[] // Properly typed shifts
  selectedEmployeeId: string
  selectedEmployeeName: string
  selectedShift: string
  date: string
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
  onCustomReasonData?: (data: { main_title: string; reason_text: string }) => void
}

// Helper function to generate time input class name
const getTimeInputClassName = (hasValue: boolean) => {
  const baseClass = "flex h-10 w-full rounded-md border bg-background pl-10 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 [color-scheme:light] dark:[color-scheme:dark]"
  const borderClass = hasValue ? 'border-green-400 dark:border-green-600' : 'border-input'
  return `${baseClass} ${borderClass}`
}

export const FormContent = memo(function FormContent({
  user,
  employees,
  shifts,
  selectedEmployeeId,
  selectedEmployeeName,
  selectedShift,
  date,
  hours,
  justification,
  isLoading = false,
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
  onSubmit,
  onCustomReasonData
}: FormContentProps) {
  // Show skeleton UI while loading
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <CardSkeleton />
        <div className="space-y-4">
          <Skeleton className="h-4 w-[200px]" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-4 w-[150px]" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-4 w-[180px]" />
          <Skeleton className="h-24 w-full" />
        </div>
        <div className="flex justify-end gap-3">
          <Skeleton className="h-10 w-[100px]" />
          <Skeleton className="h-10 w-[100px]" />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Employee Selection */}
      <EmployeeSelect 
        employees={employees}
        shifts={shifts}
        selectedEmployeeId={selectedEmployeeId}
        selectedEmployeeName={selectedEmployeeName}
        selectedShift={selectedShift}
        onShiftSelect={onShiftSelect}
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
              min={(() => {
                const today = new Date();
                const yesterday = new Date(today);
                yesterday.setDate(today.getDate() - 1);
                return yesterday.toISOString().split('T')[0];
              })()}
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
                className={getTimeInputClassName(!!startTime)}
                required
              />
            </div>
            {startTime && <p className="text-xs text-muted-foreground mt-1">Using employee's shift time</p>}
          </div>
          
          <div className="space-y-2 flex-1">
            <label className="text-sm font-medium">End Time</label>
            <div className="relative">
              <Clock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
              <input
                type="time"
                value={endTime}
                onChange={(e) => onTimeChange('endTime', e.target.value)}
                className={getTimeInputClassName(!!endTime)}
                required
              />
            </div>
            {endTime && <p className="text-xs text-muted-foreground mt-1">Using employee's shift time</p>}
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
          onCustomReasonData={onCustomReasonData}
        />
        
        {requiresSuperAdminApproval && (
          <Alert variant="destructive" className="mt-4 bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              This request will be sent to the Super Admin for approval as it exceeds 104 overtime hours for the current month.
            </AlertDescription>
          </Alert>
        )}
        
        {/* Creator Info is now hidden from UI but still stored in the backend */}
      
      <div className="mt-6 flex justify-end gap-2">
        <OvertimeFormActions
          isLoading={isLoading}
          onCancel={onCancel}
        />
      </div>
    </form>
  )
});
