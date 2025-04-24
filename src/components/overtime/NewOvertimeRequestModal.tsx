import React, { useState, useMemo, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useEmployees, useDailyOvertimeRecords } from "@/hooks/useQueryHooks";
import { supabase } from "@/integrations/supabase/client";
import { format, isThisMonth } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { UserRole, User } from "@/types";
import { useAuth } from "@/contexts/auth/useAuth";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Command, CommandInput, CommandList, CommandItem, CommandEmpty } from "@/components/ui/command";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

interface NewOvertimeRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userRole: UserRole;
  userDepartment?: string;
  companyId?: string | null;
  companyMaxHours: number;
}

export const NewOvertimeRequestModal: React.FC<NewOvertimeRequestModalProps> = ({
  open,
  onOpenChange,
  userRole,
  userDepartment,
  companyId,
  companyMaxHours,
}) => {
  // Get current user from auth context - must be at top level
  const { user } = useAuth();
  
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [fromDate, setFromDate] = useState<string>("");
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Reset form values when modal is opened
  useEffect(() => {
    if (open) {
      // Only reset if the modal is opening
      setSelectedEmployee(null);
      setFromDate('');
      setStartTime('');
      setEndTime('');
      setReason('');
      setError(null);
    }
  }, [open]);

  // Fetch employees: department_head sees only their department, others see all
  const { data: employeesData = [] } = useEmployees({
    department: userRole === "department_head" ? userDepartment : undefined,
    page: 0,
    pageSize: 100,
  });
  // Get employees from the paginated response with proper typing
  const employees: User[] = useMemo(() => {
    if (!employeesData) return [];
    // Handle the paginated response structure
    return 'employees' in employeesData ? employeesData.employees : [];
  }, [employeesData]);


  // Fetch daily overtime records directly - more efficient than a separate hook
  const { data: overtimeRecordsResponse } = useDailyOvertimeRecords({
    companyId: companyId || '',
    enabled: !!companyId
  });
  
  // Calculate monthly totals from the daily records
  const overtimeStats = useMemo(() => {
    const stats: Record<string, number> = {};
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    // If no data, return empty stats
    if (!overtimeRecordsResponse?.data) {
      return stats;
    }
    
    // Process all dates in the response - with proper type handling
    const dailyRecords = overtimeRecordsResponse.data as Record<string, Array<{
      employee_id: string;
      hours: number;
      status: string;
    }>>;
    
    Object.entries(dailyRecords).forEach(([date, records]) => {
      // Only include records from the current month
      const recordDate = new Date(date);
      if (recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear) {
        // Add up hours for each employee
        records.forEach(record => {
          if (record.status === 'approved') {
            const employeeId = record.employee_id;
            stats[employeeId] = (stats[employeeId] || 0) + Number(record.hours || 0);
          }
        });
      }
    });
    
    return stats;
  }, [overtimeRecordsResponse]);

  // Calculate total hours for this request
  const totalHours = useMemo(() => {
    if (!fromDate || !startTime || !endTime) return 0;
    const start = new Date(`${fromDate}T${startTime}`);
    const end = new Date(`${fromDate}T${endTime}`);
    return Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60 * 60));
  }, [fromDate, startTime, endTime]);

  // Check if selected employee is over max hours
  const overMax = selectedEmployee && overtimeStats[selectedEmployee.id] + totalHours > companyMaxHours;

  const handleSubmit = async () => {
    if (!selectedEmployee || !fromDate || !startTime || !endTime || !reason) {
      setError("All fields are required.");
      return;
    }
    
    try {
      setSubmitting(true);
      setError(null);
      
      // Format date for consistency
      const formattedDate = new Date(fromDate).toISOString().split('T')[0];
      
      // Calculate hours more precisely
      const startDateTime = new Date(`${fromDate}T${startTime}`);
      const endDateTime = new Date(`${fromDate}T${endTime}`);
      const hours = (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60);
      
      // Round to 2 decimal places
      const roundedHours = Number((Math.round(hours * 100) / 100).toFixed(2));
      
      // Special handling for super admin requests - they are auto-approved
      // For other roles, if over max hours, approval goes to super_admin
      const isSuperAdmin = user?.role === 'super_admin';
      const status = isSuperAdmin ? 'approved' : 'pending';
      const approvalRole = overMax ? 'super_admin' : undefined;
      
      // Create employee name from selected employee
      const employeeName = `${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}`.trim();
      
      // Get current user information for tracking who created the request
      const currentUserName = user ? (
        // Try different name formats based on what's available
        user.name || 
        `${user.firstName || ''} ${user.lastName || ''}`.trim() || 
        `${user.first_name || ''} ${user.last_name || ''}`.trim()
      ) : null;
      
      // Current timestamp for created_at and submitted_at
      const currentTimestamp = new Date().toISOString();
      
      // Prepare data for insertion based on the actual table structure
      const overtimeData = {
        employee_id: selectedEmployee.id,
        employee_name: employeeName,
        department: selectedEmployee.department || '',
        date: formattedDate,
        hours: roundedHours,
        start_time: startTime,
        end_time: endTime,
        justification: reason,
        status: status, // 'approved' for super_admin, 'pending' for others
        submitted_at: currentTimestamp,
        vp_approval_required: false,
        created_by_id: user?.id || null, // Add the creator's ID as a foreign key
        created_by_name: currentUserName, // Use the properly formatted name
        created_by_role: user?.role || null
      };
      
      console.log('Submitting overtime request:', overtimeData);
      
      // Insert the data and return the inserted record
      const { error: insertError, data } = await supabase
        .from("overtime_requests")
        .insert(overtimeData)
        .select();
      
      if (insertError) {
        console.error('Error submitting overtime request:', insertError);
        setError(`Failed to submit overtime request: ${insertError.message}`);
        return;
      }
      
      console.log('Overtime request submitted successfully:', data);
      
      // Reset form values
      setSelectedEmployee(null);
      setFromDate('');
      setStartTime('');
      setEndTime('');
      setReason('');
      
      // Close the modal
      onOpenChange(false);
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      setError(`An unexpected error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg w-full">
        <DialogHeader>
          <DialogTitle>New Overtime Request</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Employee Dropdown - Combined select and search in one component */}
          <div>
            <label className="block mb-1 font-medium">Employee</label>
            <Select
              value={selectedEmployee?.id || ''}
              onValueChange={(value) => {
                const employee = employees.find(emp => emp.id === value);
                if (employee) {
                  setSelectedEmployee(employee);
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select employee...">
                  {selectedEmployee && (
                    <>
                      {selectedEmployee.firstName || ''} {selectedEmployee.lastName || ''}
                      <span className="ml-1 text-muted-foreground">
                        ({(overtimeStats[selectedEmployee.id] || 0).toFixed(1)}h this month)
                      </span>
                    </>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-[300px] overflow-y-auto">
                {employees.length === 0 ? (
                  <div className="p-2 text-center text-muted-foreground">No employees found</div>
                ) : (
                  employees.map((employee) => (
                    <SelectItem
                      key={employee.id}
                      value={employee.id}
                      className="flex items-center justify-between"
                    >
                      <span>{employee.firstName || ''} {employee.lastName || ''}</span>
                      <span className="text-xs text-muted-foreground">
                        ({(overtimeStats[employee.id] || 0).toFixed(1)}h this month)
                      </span>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          {/* Date and Time */}
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block mb-1 font-medium">From Date</label>
              <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            </div>
            <div className="flex-1">
              <label className="block mb-1 font-medium">Start Time</label>
              <Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
            </div>
            <div className="flex-1">
              <label className="block mb-1 font-medium">End Time</label>
              <Input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
            </div>
          </div>
          {/* Total Hours */}
          <div>
            <label className="block mb-1 font-medium">Total Hours</label>
            <Input type="number" value={totalHours} readOnly />
      </div>
          {/* Reason */}
          <div>
            <label className="block mb-1 font-medium">Reason</label>
            <Textarea value={reason} onChange={e => setReason(e.target.value)} />
          </div>
          {/* Warning if over max */}
          {overMax && (
            <div className="text-sm text-red-600 font-semibold border border-red-200 rounded-lg p-2 bg-red-50">
              Employee has crossed {companyMaxHours} hours for the month. {user?.role !== 'super_admin' ? 'Approval will go to the Super Admin.' : 'As a Super Admin, your request will be auto-approved.'}
            </div>
          )}
          {error && <div className="text-red-600 text-sm">{error}</div>}
        </div>
        <DialogFooter className="mt-4 flex gap-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="default" onClick={handleSubmit} disabled={submitting}>
            Submit
          </Button>
         </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NewOvertimeRequestModal;
