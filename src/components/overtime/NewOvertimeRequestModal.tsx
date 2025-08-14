import { useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchEmployeeInput } from "./components/SearchEmployeeInput";
import { EmployeeShiftInfo } from "./components/EmployeeShiftInfo";
import { JustificationInput } from "./form/JustificationInput";
import { getYesterdayDate } from "@/lib/utils";
import { useOvertimeRequestForm } from "./hooks/useOvertimeRequestForm";
import { UserRole } from "@/types";

interface NewOvertimeRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userRole?: UserRole;
  userDepartment?: string[];
  companyId?: string | null;
}

export function NewOvertimeRequestModal({
  open,
  onOpenChange,
  userRole,
  userDepartment,
  companyId
}: NewOvertimeRequestModalProps) {
  const {
    selectedEmployee,
    setSelectedEmployee,
    fromDate,
    setFromDate,
    startTime, 
    setStartTime,
    endTime,
    setEndTime,
    justification,
    setJustification,
    error,
    submitting,
    totalHours,
    totalHoursError,
    totalHoursIsValid,
    shiftOverlapError,
    hasShiftOverlap,
    overtimeStats,
    // Holiday information
    holidayInfo,
    isHoliday,
    willDeductBreak,
    breakDeductionNotice,
    // Functions
    resetForm,
    handleSubmit
  } = useOvertimeRequestForm({
    onSuccess: () => onOpenChange(false),
    companyId
  });

  // Reset form values when modal is opened
  useEffect(() => {
    if (open) {
      resetForm();
    }
  }, [open, resetForm]);

  const monthlyHours = selectedEmployee ? ((overtimeStats?.[selectedEmployee.id] ?? 0).toFixed(1)) : "—";

  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="w-full max-w-[90vw] sm:max-w-[500px] md:max-w-[540px] p-4 sm:p-5 max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>New Overtime Request</DialogTitle>
          </DialogHeader>
        
        <div className="space-y-6 py-4 px-4">
          {/* Row 0: Alerts */}
          {isHoliday && holidayInfo && (
            <div className="text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-md border border-amber-200 dark:border-amber-700">
              🎉 {holidayInfo.name} - All hours are overtime
            </div>
          )}
          {!isHoliday && !hasShiftOverlap && willDeductBreak && breakDeductionNotice && (
            <div className="text-xs text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-md border border-blue-200 dark:border-blue-700">
              {breakDeductionNotice}
            </div>
          )}

          {/* Basic Information */}
          <div className="space-y-4">
            
            <div className="grid grid-cols-12 gap-4 items-end">
              {/* Employee Selection */}
              <div className="col-span-8 space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  Employee
                  {selectedEmployee && (
                    <span className="text-muted-foreground font-normal text-xs">(This month: {monthlyHours}h)</span>
                  )}
                </Label>
                <SearchEmployeeInput 
                  value={selectedEmployee?.id || ''}
                  onChange={setSelectedEmployee}
                  userRole={userRole}
                  userDepartment={userDepartment}
                  hideLabel
                />
              </div>
              
              {/* Date Picker */}
              <div className="col-span-4 space-y-2">
                <Label className="text-sm font-medium">Date</Label>
                <Input 
                  type="date" 
                  value={fromDate} 
                  onChange={(e) => setFromDate(e.target.value)}
                  className="h-9 date-input"
                  min={getYesterdayDate()}
                />
              </div>
            </div>
          </div>
              
          {/* Shift Information */}
          {selectedEmployee && fromDate && (
            <div className="space-y-3">
              <EmployeeShiftInfo 
                employeeId={selectedEmployee.id}
                employeeName={`${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}`.trim() || selectedEmployee.name || 'Unknown Employee'}
                otDate={fromDate}
                className="text-xs"
              />
            </div>
          )}
              
          {/* Time Details */}
          <div className="space-y-4">
            
            <div className="grid grid-cols-12 gap-4 items-end">
              {/* Left group: Start + End (left aligned) */}
              <div className="col-span-8">
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-6 space-y-2">
                    <Label className="text-sm font-medium">Start Time</Label>
                    <Input 
                      type="time" 
                      value={startTime} 
                      onChange={e => setStartTime(e.target.value)} 
                      className="h-9 w-36"
                    />
                  </div>
                  <div className="col-span-6 space-y-2">
                    <Label className="text-sm font-medium">End Time</Label>
                    <Input 
                      type="time" 
                      value={endTime} 
                      onChange={e => setEndTime(e.target.value)} 
                      className="h-9 w-36"
                    />
                  </div>
                </div>
              </div>

              {/* Right group: Total Hours (right aligned) */}
              <div className="col-span-4">
                <div className="flex justify-end">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Total Hours</Label>
                    <Input 
                      value={totalHours !== null ? `${totalHours.toFixed(2)}h` : '—'}
                      className="h-9 w-28 bg-muted/30 border-border text-foreground font-medium"
                      readOnly
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Justification */}
          <div className="space-y-4">
            
            <div className="space-y-2">
              <JustificationInput
                justification={justification}
                onJustificationChange={setJustification}
              />
                </div>
          </div>

          {/* Validation Errors */}
          </div>

        <DialogFooter className="pt-4 px-4">
          <div className="flex w-full items-center justify-between gap-3">
            {/* Compact inline messages on the left */}
            <div className="flex flex-col gap-1 max-w-[60%]">
              {shiftOverlapError && !isHoliday && (
                <div className="text-xs text-destructive/90 bg-destructive/10 px-2 py-1 rounded border border-destructive/20 leading-snug">
                  Overlaps shift hours. Pick time outside shift.
                </div>
              )}
              {totalHoursError && (
                <div className="text-xs text-destructive/90 bg-destructive/10 px-2 py-1 rounded border border-destructive/20 leading-snug">
                  Invalid duration. Check start/end.
                </div>
              )}
              {error && (
                <div className="text-xs text-destructive/90 bg-destructive/10 px-2 py-1 rounded border border-destructive/20 leading-snug">
                  {error}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting} className="h-9">
                Cancel
              </Button>
              <Button
                onClick={(e) => handleSubmit(e)} 
                disabled={!totalHoursIsValid || hasShiftOverlap} 
                className="h-9"
              >
                Submit Request
              </Button>
            </div>
          </div>
        </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}
