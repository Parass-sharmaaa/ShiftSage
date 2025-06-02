import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDailyOvertimeRecords, useSearchableInfiniteEmployees } from "@/hooks/useQueryHooks";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { UserRole, User } from "@/types";
import { useAuth } from "@/contexts/auth/useAuth";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import { toast as sonnerToast } from "sonner";
import { calculateOvertimeHours, getCompanyOvertimeThreshold } from "@/utils/overtimeUtils";
import { Loader2 } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";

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
  // Get current user from auth context - must be at top level
  const { user } = useAuth();
  
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [fromDate, setFromDate] = useState<string>("");
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [employeeSearch, setEmployeeSearch] = useState("");
  
  // Debounce the search input to avoid too many requests
  const debouncedSearch = useDebounce(employeeSearch, 300);
  
  // Sanitize search input to prevent SQL injection
  const sanitizedSearch = useMemo(() => {
    if (!debouncedSearch) return '';
    // Remove characters that could be used for SQL injection
    // but allow hyphens and underscores which are common in names
    return debouncedSearch.replace(/[\\;'"=*%]/g, '');
  }, [debouncedSearch]);

  // Fetch company threshold
  const { data: companyThreshold } = useQuery({
    queryKey: ['companyThreshold', companyId],
    queryFn: async () => {
      if (!companyId) return null;
      return getCompanyOvertimeThreshold(companyId);
    },
    enabled: !!companyId
  });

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
      setEmployeeSearch('');
    }
  }, [open]);

  // Use searchable infinite query for employees with pagination and server-side search
  const {
    data: infiniteEmployeesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status: employeesStatus,
    refetch: refetchEmployees,
    isRefetching
  } = useSearchableInfiniteEmployees({
    department: userRole === "department_head" ? userDepartment : undefined,
    searchQuery: sanitizedSearch,
    pageSize: 50, // Smaller page size for faster initial load
    enabled: open, // Only fetch when modal is open
    sortField: 'name',
    sortDirection: 'asc'
  });

  // Merge all pages of employees into a single array
  const employees = useMemo(() => {
    if (!infiniteEmployeesData) return [];
    return infiniteEmployeesData.pages.flatMap(page => page.employees || []);
  }, [infiniteEmployeesData]);

  // Group employees by department for display
  const groupedEmployees = useMemo(() => {
    if (!employees || employees.length === 0) return {};
    
    return employees.reduce((acc, employee) => {
      // Ensure department is an array and handle cases where it might be a string or undefined
      const departments = Array.isArray(employee.department) 
        ? employee.department 
        : typeof employee.department === 'string' 
          ? [employee.department] 
          : ['Undefined Department'];
      
      departments.forEach(dept => {
        if (!acc[dept]) {
          acc[dept] = [];
        }
        acc[dept].push(employee);
      });
      return acc;
    }, {} as Record<string, User[]>);
  }, [employees]);

  // Reset search when the search query changes
  useEffect(() => {
    if (sanitizedSearch !== debouncedSearch && debouncedSearch !== employeeSearch) return;
    
    // Only refetch if we need to - either empty search with no data, or non-empty search
    if ((!sanitizedSearch && (!employees || employees.length === 0)) || sanitizedSearch) {
      refetchEmployees();
    }
  }, [sanitizedSearch, refetchEmployees, employees, debouncedSearch, employeeSearch]);

  // Observer for intersection with last employee item
  const observer = useRef<IntersectionObserver | null>(null);
  const lastEmployeeRef = useCallback((node: HTMLDivElement | null) => {
    if (isFetchingNextPage) return;
    
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage) {
        fetchNextPage();
      }
    });
    
    if (node) observer.current.observe(node);
  }, [isFetchingNextPage, fetchNextPage, hasNextPage]);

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
    if (!startTime || !endTime) return 0;
    
    const { hours, error } = calculateOvertimeHours(startTime, endTime);
    if (error) {
      toast({
        variant: "destructive",
        description: error
      });
      return 0;
    }
    return hours;
  }, [startTime, endTime]);

  // Check if selected employee is over max hours
  const overMax = selectedEmployee && overtimeStats[selectedEmployee.id] + totalHours > (companyThreshold || 104);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      if (!selectedEmployee || !fromDate || !startTime || !endTime || !reason) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: "Please fill in all required fields"
        });
        return;
      }

      // Parse times for validation
      const [startHour, startMin] = startTime.split(':').map(Number);
      const [endHour, endMin] = endTime.split(':').map(Number);
      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;
      
      // Validate time range
      if (startMinutes === endMinutes) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: "Start and end time cannot be the same"
        });
        return;
      }

      // For same-day shifts, ensure end time is after start time
      if (endMinutes < startMinutes) {
        // This is an overnight shift - no validation needed
      } else if (endMinutes - startMinutes < 30) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: "Minimum overtime duration is 30 minutes"
        });
        return;
      }

      // Validate hours
      const hoursNum = totalHours;
      if (isNaN(hoursNum) || hoursNum <= 0 || hoursNum > 24) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: "Invalid overtime hours (must be between 0 and 24)"
        });
        return;
      }

      // Validate date is not in the past
      const selectedDate = new Date(fromDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      // If selected date is today, ensure start time hasn't passed
      if (selectedDate.getTime() === today.getTime()) {
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        
        const [startHour, startMin] = startTime.split(':').map(Number);
        const startTimeInMinutes = startHour * 60 + startMin;
        const currentTimeInMinutes = currentHour * 60 + currentMinute;
        
        if (startTimeInMinutes < currentTimeInMinutes) {
          toast({
            variant: "destructive",
            title: "Validation Error",
            description: "Cannot create overtime request for a time that has already passed"
          });
          return;
        }
      } else if (selectedDate < today) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: "Cannot create overtime request for past dates"
        });
        return;
      }

      setSubmitting(true);
      setError(null);
      
      // Format date for consistency
      const formattedDate = new Date(fromDate).toISOString().split('T')[0];
      
      // Special handling for super admin requests - they are auto-approved
      // For other roles, if over max hours, approval goes to super_admin
      const isSuperAdmin = user?.role === 'super_admin';
      const status = isSuperAdmin ? 'approved' : 'pending';
      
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
        hours: totalHours,
        start_time: startTime,
        end_time: endTime,
        justification: reason,
        status: status, // 'approved' for super_admin, 'pending' for others
        submitted_at: currentTimestamp,
        vp_approval_required: overMax, // Set to true if over threshold
        created_by_id: user?.id || null,
        created_by_name: currentUserName,
        created_by_role: user?.role || null,
        // Add approver fields if super admin is creating the request
        ...(isSuperAdmin ? {
          approver_id: user?.id || null,
          approver_name: currentUserName,
          approver_comment: 'Auto-approved by Super Admin'
        } : {})
      };
      
      console.debug('Submitting overtime request:', { overtimeData });
      
      // Insert the data and return the inserted record
      const { error: insertError, data } = await supabase
        .from('overtime_requests')
        .insert(overtimeData)
        .select();
      
      if (insertError) {
        console.error('Error submitting overtime request:', { error: insertError });
        setError(`Failed to submit overtime request: ${insertError.message}`);
        return;
      }
      
      console.debug('Overtime request submitted successfully:', { data });
      
      // Reset form values
      setSelectedEmployee(null);
      setFromDate('');
      setStartTime('');
      setEndTime('');
      setReason('');
      
      // Close the modal
      onOpenChange(false);
      
      sonnerToast("Overtime request submitted successfully");

      // Warning message for over threshold
      if (overMax) {
        sonnerToast(`Overtime Threshold Exceeded: This request exceeds the company's overtime threshold of ${companyThreshold} hours. ${
            user?.role !== 'super_admin' 
              ? 'It will require Super Admin approval.' 
              : 'As a Super Admin, your request will be auto-approved.'
        }`);
      }
    } catch (error) {
      console.error('Error submitting overtime request:', { error });
      sonnerToast("Error: Failed to submit overtime request");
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
                {/* Search bar at the top of the dropdown - now triggers server-side search */}
                <div className="sticky top-0 z-10 bg-background p-2 border-b">
                  <Input
                    placeholder="Search employees by name or email..."
                    value={employeeSearch}
                    onChange={e => setEmployeeSearch(e.target.value)}
                    className="w-full"
                  />
                </div>

                {employeesStatus === "pending" || isRefetching ? (
                  <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2">Searching employees...</span>
                  </div>
                ) : employeesStatus === "error" ? (
                  <div className="p-4 text-center text-destructive">
                    Error loading employees. Please try again.
                  </div>
                ) : Object.keys(groupedEmployees).length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">
                    {employeeSearch ? "No employees match your search" : "No employees found"}
                  </div>
                ) : (
                  Object.entries(groupedEmployees).map(([department, empList]) => (
                    <SelectGroup key={department}>
                      <SelectLabel className="text-xs font-semibold text-muted-foreground pl-2 py-1.5">
                        {department} ({empList.length})
                      </SelectLabel>
                      {empList.map((emp, index) => {
                        const isLast = index === empList.length - 1 && 
                                       department === Object.keys(groupedEmployees)[Object.keys(groupedEmployees).length - 1];
                        
                        return (
                          <div key={emp.id} ref={isLast ? lastEmployeeRef : null}>
                            <SelectItem value={emp.id}>
                              <div className="flex flex-col">
                                <span>{emp.name}</span>
                                <span className="text-xs text-muted-foreground">{emp.email}</span>
                              </div>
                            </SelectItem>
                          </div>
                        );
                      })}
                    </SelectGroup>
                  ))
                )}
                
                {isFetchingNextPage && (
                  <div className="flex items-center justify-center p-2 border-t">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    <span className="text-sm">Loading more...</span>
                  </div>
                )}
                
                {!isFetchingNextPage && hasNextPage && employees.length > 0 && (
                  <div className="p-2 text-center text-sm text-muted-foreground border-t">
                    Scroll for more employees
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>
          {/* Date and Time */}
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block mb-1 font-medium">From Date</label>
              <Input 
                type="date" 
                value={fromDate} 
                onChange={(e) => setFromDate(e.target.value)}
                // Set minimum date to today
                min={new Date().toISOString().split('T')[0]}
              />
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
            <div className="text-sm text-amber-600 font-semibold border border-amber-200 rounded-lg p-2 bg-amber-50">
              Employee has crossed {companyThreshold} hours for the month. {
                user?.role !== 'super_admin' 
                  ? 'Approval will go to the Super Admin.' 
                  : 'As a Super Admin, your request will be auto-approved.'
              }
            </div>
          )}
          {error && <div className="text-red-600 text-sm">{error}</div>}
        </div>
        <DialogFooter className="mt-4 flex gap-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="default" onClick={handleSubmit} disabled={submitting}>
            Submit Request
          </Button>
         </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NewOvertimeRequestModal;
