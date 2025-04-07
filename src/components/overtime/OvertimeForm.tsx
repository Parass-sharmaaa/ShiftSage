
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FormContent } from "./form/FormContent"
import { ApprovalDialog } from "./form/ApprovalDialog"
import { useOvertimeForm } from "./hooks/useOvertimeForm"
import { userProfileToUser } from "@/utils/typeAdapters"

interface OvertimeFormProps {
  onRequestSubmitted?: () => void;
}

export function OvertimeForm({ onRequestSubmitted }: OvertimeFormProps) {
  const {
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
    showVpApprovalDialog,
    vpApprovalMessage,
    handleEmployeeSelect,
    handleShiftSelect,
    handleDateChange,
    handleJustificationChange,
    handleSubmit,
    handleCancel,
    handleVpApprovalContinue,
    setShowVpApprovalDialog,
    setHours,
    startTime,
    endTime,
    handleTimeChange
  } = useOvertimeForm({ onRequestSubmitted })
  
  const adaptedUser = userProfileToUser(user);
  const isInDialog = !!onRequestSubmitted;
  
  if (isInDialog) {
    return (
      <>
        <FormContent 
          user={adaptedUser}
          employees={employees}
          shifts={shifts}
          selectedEmployeeId={selectedEmployeeId}
          selectedEmployeeName={selectedEmployeeName}
          date={date}
          selectedShift={selectedShift}
          hours={hours}
          justification={justification}
          isLoading={isLoading}
          requiresSuperAdminApproval={requiresSuperAdminApproval}
          onEmployeeSelect={handleEmployeeSelect}
          onDateChange={handleDateChange}
          onShiftSelect={handleShiftSelect}
          onHoursChange={setHours}
          onJustificationChange={handleJustificationChange}
          onTimeChange={handleTimeChange}
          startTime={startTime}
          endTime={endTime}
          onCancel={handleCancel}
          onSubmit={handleSubmit}
        />
        
        <ApprovalDialog
          isOpen={showVpApprovalDialog}
          message={vpApprovalMessage}
          onOpenChange={setShowVpApprovalDialog}
          onContinue={handleVpApprovalContinue}
        />
      </>
    );
  }
  
  return (
    <Card className="max-w-2xl mx-auto bg-muted/30">
      <CardHeader>
        <CardTitle>Submit Overtime Request</CardTitle>
        <CardDescription>
          {adaptedUser?.role === 'department_head' 
            ? "Submit an overtime request for an employee in your department" 
            : "Fill out the form to request overtime hours"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormContent 
          user={adaptedUser}
          employees={employees}
          shifts={shifts}
          selectedEmployeeId={selectedEmployeeId}
          selectedEmployeeName={selectedEmployeeName}
          date={date}
          selectedShift={selectedShift}
          hours={hours}
          justification={justification}
          isLoading={isLoading}
          requiresSuperAdminApproval={requiresSuperAdminApproval}
          onEmployeeSelect={handleEmployeeSelect}
          onDateChange={handleDateChange}
          onShiftSelect={handleShiftSelect}
          onHoursChange={setHours}
          onJustificationChange={handleJustificationChange}
          onTimeChange={handleTimeChange}
          startTime={startTime}
          endTime={endTime}
          onCancel={handleCancel}
          onSubmit={handleSubmit}
        />
        
        <ApprovalDialog
          isOpen={showVpApprovalDialog}
          message={vpApprovalMessage}
          onOpenChange={setShowVpApprovalDialog}
          onContinue={handleVpApprovalContinue}
        />
      </CardContent>
    </Card>
  );
}

export default OvertimeForm;
