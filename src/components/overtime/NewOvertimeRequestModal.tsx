import React, { useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserRole } from "@/types";
import { toast } from "@/components/ui/use-toast";
import { toast as sonnerToast } from "sonner";
import { EmployeeSearchSelect } from "./components/EmployeeSearchSelect";
import { JustificationInput } from "./form/JustificationInput";
import { ConfirmationDialog } from "./components/ConfirmationDialog";
import { getYesterdayDate } from "@/lib/utils";
import { useOvertimeRequestForm } from "./hooks/useOvertimeRequestForm";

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
    showBreakTimeConfirm,
    setShowBreakTimeConfirm,
    breakTimeConfirmMsg,
    showRealtimeBreakTimeModal,
    setShowRealtimeBreakTimeModal,
    realtimeBreakTimeMsg,
    adjustedBreakTimeHours,
    dailyOvertimeError,
    totalHours,
    overMax,
    justificationLabel,
    overtimeStats,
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

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-full max-w-2xl h-[90vh] max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>New Overtime Request</DialogTitle>
            <DialogDescription>
              Create a new overtime request by filling out the form below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 h-full overflow-y-auto px-4 pb-4">
            {/* Employee Dropdown - Using our extracted component */}
            <EmployeeSearchSelect 
                value={selectedEmployee?.id || ''}
              onChange={setSelectedEmployee}
              userRole={userRole}
              userDepartment={userDepartment}
              overtimeStats={overtimeStats}
              open={open}
            />
            
            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block mb-2 text-sm font-medium">From Date</label>
                <Input 
                  type="date" 
                  value={fromDate} 
                  onChange={(e) => setFromDate(e.target.value)}
                  className="h-11"
                  min={getYesterdayDate()}
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium">Start Time</label>
                <Input 
                  type="time" 
                  value={startTime} 
                  onChange={e => setStartTime(e.target.value)} 
                  className="h-11"
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium">End Time</label>
                <Input 
                  type="time" 
                  value={endTime} 
                  onChange={e => setEndTime(e.target.value)} 
                  className="h-11"
                />
              </div>
            </div>
            
            {/* Total Hours */}
            <div>
              <label className="block mb-2 text-sm font-medium">Total Hours</label>
              <Input 
                type="number" 
                value={totalHours} 
                readOnly 
                className="h-11 bg-muted/50" 
              />
              {dailyOvertimeError && (
                <div className="text-red-600 text-sm mt-1">{dailyOvertimeError}</div>
              )}
            </div>
            
            {/* Error message above category field */}
            {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
            
            {/* Justification Input - Component already has its own label */}
            <JustificationInput
              justification={justification}
              onJustificationChange={setJustification}
              onCustomReasonData={(data) => {
                setCustomReasonData(data);
              }}
            />
            
            {/* Warning if over max */}
            {overMax && (
              <div className="text-sm text-amber-600 font-semibold border border-amber-200 rounded-lg p-2 bg-amber-50">
                Employee has crossed {overtimeStats[selectedEmployee?.id || ''] || 0} hours for the month. {
                  userRole !== 'super_admin' 
                    ? 'Approval will go to the Super Admin.' 
                    : 'As a Super Admin, your request will be auto-approved.'
                }
              </div>
            )}
          </div>
          <DialogFooter className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button
              variant="default"
              onClick={() => setConfirmationOpen(true)}
              disabled={
                submitting ||
                !selectedEmployee ||
                !fromDate ||
                !startTime ||
                !endTime ||
                !(justification.trim() || (customReasonData.main_title.trim() && customReasonData.reason_text.trim())) ||
                !!dailyOvertimeError
              }
            >
              Submit Request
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
                } catch (err: any) {
            toast({
              variant: "destructive",
              description: err?.message || 'Failed to submit request'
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
          "Total Hours": totalHours || '-',
          "Justification": justificationLabel,
          "Department": selectedEmployee && selectedEmployee.department ? 
            (Array.isArray(selectedEmployee.department) ? 
              selectedEmployee.department.join(', ') : selectedEmployee.department) : '-'
        }}
      />

      {/* Break Time Confirmation Modal */}
      <ConfirmationDialog
        open={showBreakTimeConfirm}
        onOpenChange={setShowBreakTimeConfirm}
        title="Break Time Adjustment"
        description={breakTimeConfirmMsg || ''}
        onConfirm={async () => {
                setShowBreakTimeConfirm(false);
                if (adjustedBreakTimeHours !== null) {
                  await handleSubmit(undefined, { skipBreakTimeCheck: true, adjustedHours: adjustedBreakTimeHours });
          }
        }}
      />

      {/* Real-time Break Time Modal */}
      <ConfirmationDialog
        open={showRealtimeBreakTimeModal}
        onOpenChange={setShowRealtimeBreakTimeModal}
        title="Break Time Adjustment"
        description={realtimeBreakTimeMsg || ''}
        onConfirm={() => setShowRealtimeBreakTimeModal(false)}
        confirmText="OK"
        cancelText="Close"
      />
    </>
  );
};

export default NewOvertimeRequestModal;
