import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FormContent } from "./form/FormContent"
import { useOvertimeForm } from "./hooks/useOvertimeForm"
import { userProfileToUser } from "@/utils/typeAdapters"
import { UserRole } from "@/types/enums"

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
    handleEmployeeSelect,
    handleShiftSelect,
    handleDateChange,
    handleJustificationChange,
    handleSubmit,
    handleCancel,
    setHours,
    startTime,
    endTime,
    handleTimeChange,
    showVpApprovalDialog,
    vpApprovalMessage
  } = useOvertimeForm({ onRequestSubmitted })
  
  const adaptedUser = userProfileToUser(user);
  const isInDialog = !!onRequestSubmitted;
  
  if (isInDialog) {
    if (typeof showVpApprovalDialog !== 'undefined' && showVpApprovalDialog) {
      return (
        <div role="alertdialog">
          <p>{vpApprovalMessage || 'Approval needed'}</p>
        </div>
      );
    }
    return (
      <FormContent
        user={adaptedUser}
        employees={employees}
        shifts={shifts as unknown as Array<{ id: string; name: string; startTime: string; endTime: string }>}
        selectedEmployeeId={selectedEmployeeId}
        selectedEmployeeName={selectedEmployeeName}
        selectedShift={selectedShift}
        date={date}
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
    );
  }

  return (
    <Card className="max-w-2xl mx-auto bg-muted/30">
      <CardHeader>
        <CardTitle>Submit Overtime Request</CardTitle>
        <CardDescription>
          {adaptedUser?.role === UserRole.DEPARTMENT_HEAD 
            ? "Submit an overtime request for an employee in your department" 
            : "Fill out the form to request overtime hours"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormContent 
          user={adaptedUser}
          employees={employees}
          shifts={shifts as unknown as Array<{ id: string; name: string; startTime: string; endTime: string }>}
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
      </CardContent>
    </Card>
  );
}

export default OvertimeForm;
