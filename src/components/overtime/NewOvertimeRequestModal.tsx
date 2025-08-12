import React, { useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserRole } from "@/types";
import { toast } from "@/components/ui/use-toast";
import { SearchEmployeeInput } from "./components/SearchEmployeeInput";
import { JustificationInput } from "./form/JustificationInput";
import { ConfirmationDialog } from "./components/ConfirmationDialog";
import { EmployeeShiftInfo } from "./components/EmployeeShiftInfo";
import { getYesterdayDate } from "@/lib/utils";
import { useOvertimeRequestForm } from "./hooks/useOvertimeRequestForm";
import { Clock, User, Calendar, MessageSquare, Timer } from "lucide-react";

// Add scrollbar styles globally
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    .scrollbar-hide::-webkit-scrollbar-button { display: none; }
    .scrollbar-hide::-webkit-scrollbar { width: 8px; }
    .scrollbar-hide { scrollbar-width: thin; }
    .scrollbar-hide::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 4px; }
  `;
  document.head.appendChild(style);
}

interface NewOvertimeRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userRole: UserRole;
  userDepartment?: string[];
  companyId?: string | null;
}

export const NewOvertimeRequestModal: React.FC<NewOvertimeRequestModalProps> = ({
  open,
  onOpenChange,
  userRole,
  userDepartment,
  companyId,
}) => {
  // Use our custom form hook
  const {
    // Form state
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
    customReasonData,
    setCustomReasonData,
    error,
    confirmationError,
    setConfirmationError,
    submitting,
    setSubmitting,
    confirmationOpen,
    setConfirmationOpen,

    dailyOvertimeError,
    overMax,
    totalHours,
    totalHoursError,
    totalHoursIsValid,
    shiftOverlapError,
    hasShiftOverlap,
    justificationLabel,
    overtimeStats,
    employeeBreakHours,
    // Break deduction modal state
    showBreakDeductionModal,
    breakDeductionData,
    // Functions
    resetForm,
    handleSubmit,
    handleBreakDeductionConfirm,
    handleBreakDeductionCancel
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

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-full max-w-2xl max-h-[90vh] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
          <DialogHeader className="bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 text-white rounded-t-lg -mx-6 -mt-6 px-6 py-4 mb-6">
            <DialogTitle className="text-xl font-semibold flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <Clock className="h-4 w-4" />
              </div>
              New Overtime Request
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 overflow-y-auto px-4 pb-4 max-h-[calc(90vh-200px)]">
            {/* Single consolidated card for all sections */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 p-6 hover:shadow-lg transition-all duration-300 hover:border-slate-300 dark:hover:border-slate-600">
              
              {/* Employee Details section */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                    <User className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  </div>
                  <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">Employee Details</h3>
                </div>
                <div className="flex gap-4">
                  <div className="flex-[7]">
                    <SearchEmployeeInput 
                      value={selectedEmployee?.id || ''}
                      onChange={setSelectedEmployee}
                      userRole={userRole}
                      userDepartment={userDepartment}
                    />
                    {selectedEmployee && overtimeStats && (
                      <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-3 py-2 rounded-md flex items-center justify-between">
                        <span>Current month overtime:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {(overtimeStats[selectedEmployee.id] || 0).toFixed(1)}h
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex-[3]">
                    <label className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">OT Date</label>
                    <Input 
                      type="date" 
                      value={fromDate} 
                      onChange={(e) => setFromDate(e.target.value)}
                      className="h-11 date-input w-full border-slate-200 dark:border-slate-600 focus:border-slate-400 dark:focus:border-slate-500 transition-colors"
                      min={getYesterdayDate()}
                    />
                  </div>
                </div>
              </div>
              
              {/* Divider */}
              <div className="border-t border-slate-200 dark:border-slate-700 mb-6"></div>
              
              {/* Shift Information section */}
              {selectedEmployee && fromDate && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-6 h-6 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                      <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">Shift Information</h3>
                  </div>
                  <EmployeeShiftInfo 
                    employeeId={selectedEmployee.id}
                    employeeName={`${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}`.trim() || selectedEmployee.name || 'Unknown Employee'}
                    otDate={fromDate}
                  />
                </div>
              )}
              
              {/* Divider */}
              <div className="border-t border-slate-200 dark:border-slate-700 mb-6"></div>
              
              {/* Time section */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                    <Timer className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">Time Details</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="relative">
                    <label className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Start time</label>
                    <div className="relative">
                      <Input 
                        type="time" 
                        value={startTime} 
                        onChange={e => setStartTime(e.target.value)} 
                        className="h-11 pl-10 border-slate-200 dark:border-slate-600 focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors hover:border-indigo-300 dark:hover:border-indigo-600"
                      />
                      <Clock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                  <div className="relative">
                    <label className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">End time</label>
                    <div className="relative">
                      <Input 
                        type="time" 
                        value={endTime} 
                        onChange={e => setEndTime(e.target.value)} 
                        className="h-11 pl-10 border-slate-200 dark:border-slate-600 focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors hover:border-indigo-300 dark:hover:border-indigo-600"
                      />
                      <Clock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-lg p-4 border border-emerald-200 dark:border-emerald-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center">
                        <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold">✓</span>
                      </div>
                      <label className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Total Hours</label>
                    </div>
                    <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                      {totalHours !== null ? `${totalHours.toFixed(2)}h` : '—'}
                    </div>
                  </div>
                  {/* Validation error for total hours only - keep in this section */}
                  {totalHoursError && (
                    <div className="mt-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-md border border-red-200 dark:border-red-700">
                      {totalHoursError}
                    </div>
                  )}
                </div>

                {/* Shift overlap error - separate from total hours */}
                {shiftOverlapError && (
                  <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-md border border-red-200 dark:border-red-700 mt-3">
                    {shiftOverlapError}
                  </div>
                )}
                {dailyOvertimeError && (
                  <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg">
                    <div className="text-red-600 dark:text-red-400 text-sm font-medium">{dailyOvertimeError}</div>
                  </div>
                )}
              </div>
              
              {/* Divider */}
              <div className="border-t border-slate-200 dark:border-slate-700 mb-6"></div>
              
              {/* Justification details section */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                    <MessageSquare className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">Justification Details</h3>
                </div>
                <JustificationInput
                  justification={justification}
                  onJustificationChange={setJustification}
                  onCustomReasonData={(data) => {
                    setCustomReasonData(data);
                  }}
                />
              </div>
            </div>
            
            {/* Error message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                    <span className="text-red-600 dark:text-red-400 text-xs font-bold">!</span>
                  </div>
                  <div className="text-red-600 dark:text-red-400 text-sm font-medium">{error}</div>
                </div>
              </div>
            )}
            
            {/* Warning if over max */}
            {overMax && (
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-amber-600 dark:text-amber-400 text-sm font-bold">⚠</span>
                  </div>
                  <div className="text-sm">
                    <div className="font-semibold text-amber-800 dark:text-amber-300 mb-1">Overtime Threshold Exceeded</div>
                    <div className="text-amber-700 dark:text-amber-400">
                      Employee has crossed {overtimeStats[selectedEmployee?.id || ''] || 0} hours for the month. {
                        userRole !== 'super_admin' 
                          ? 'Approval will go to the Super Admin.' 
                          : 'As a Super Admin, your request will be auto-approved.'
                      }
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="mt-6 flex gap-3 px-6 py-4 bg-slate-50 dark:bg-slate-800/50 -mx-6 -mb-6 rounded-b-lg border-t border-slate-200 dark:border-slate-700">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={submitting}
              className="flex-1 h-11 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </Button>
            <Button
              onClick={() => setConfirmationOpen(true)}
              disabled={
                submitting ||
                !selectedEmployee ||
                !fromDate ||
                !startTime ||
                !endTime ||
                !totalHoursIsValid ||
                hasShiftOverlap ||
                !(justification.trim() || (customReasonData.main_title.trim() && customReasonData.reason_text.trim())) ||
                !!dailyOvertimeError
              }
              className="flex-1 h-11 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 dark:from-slate-600 dark:to-slate-700 dark:hover:from-slate-700 dark:hover:to-slate-800 text-white shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Submitting...
                </div>
              ) : (
                "Submit Request"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Modal - Using our extracted component */}
      <ConfirmationDialog
        open={confirmationOpen}
        onOpenChange={setConfirmationOpen}
        title="Confirm Submission"
        description="Please review your overtime request details before submitting:"
        onConfirm={async () => {
                setSubmitting(true);
                setConfirmationError(null);
                setConfirmationOpen(false);
                onOpenChange(false); // Close the main modal immediately
          
                try {
                  await handleSubmit(undefined, { skipBreakTimeCheck: true });
                } catch (err: unknown) {
            toast({
              variant: "destructive",
              description: err instanceof Error ? err.message : 'Failed to submit request'
            });
                } finally {
                  setSubmitting(false);
                }
        }}
        isSubmitting={submitting}
        error={confirmationError}
        details={{
          "Employee": selectedEmployee ? `${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}` : '-',
          "Date": fromDate || '-',
          "Start Time": startTime || '-',
          "End Time": endTime || '-',
          "Total Hours": totalHours !== null ? `${totalHours.toFixed(2)}h` : '-',
          "Justification": justificationLabel,
          "Department": selectedEmployee && selectedEmployee.department ? 
            (Array.isArray(selectedEmployee.department) ? 
              selectedEmployee.department.join(', ') : selectedEmployee.department) : '-'
        }}
      />

      {/* Break Deduction Confirmation Modal */}
      <Dialog open={showBreakDeductionModal} onOpenChange={handleBreakDeductionCancel}>
        <DialogContent className="w-full max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Break Time Deduction
            </DialogTitle>
            <DialogDescription>
              Please review the break time deduction for this overtime request.
            </DialogDescription>
          </DialogHeader>
          
          {breakDeductionData && (
            <div className="space-y-4">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <p className="text-sm text-amber-800 dark:text-amber-200 font-medium mb-2">
                  Total OT hours for this day will be 8 or more. Break time of {breakDeductionData.breakHours}h will be deducted.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Already approved for this day:</span>
                    <span className="font-medium">{breakDeductionData.approvedHours.toFixed(2)}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Current request (original):</span>
                    <span className="font-medium">{breakDeductionData.originalHours.toFixed(2)}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Break time deduction:</span>
                    <span className="font-medium text-red-600">-{breakDeductionData.breakHours.toFixed(2)}h</span>
                  </div>
                  <hr className="border-amber-300 dark:border-amber-700" />
                  <div className="flex justify-between font-semibold">
                    <span>Final payable hours:</span>
                    <span className="text-green-600 dark:text-green-400">{breakDeductionData.finalHours.toFixed(2)}h</span>
                  </div>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground">
                Do you want to proceed with the break time deduction?
              </p>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={handleBreakDeductionCancel}>
              Cancel
            </Button>
            <Button onClick={handleBreakDeductionConfirm}>
              Confirm & Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </>
  );
};

export default NewOvertimeRequestModal;
