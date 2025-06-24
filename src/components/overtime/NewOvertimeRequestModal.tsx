import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDailyOvertimeRecords, useSearchableInfiniteEmployees } from "@/hooks/useQueryHooks";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { UserRole, User } from "@/types";
import { useAuth } from "@/contexts/auth/useAuth";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import { toast as sonnerToast } from "sonner";
import { calculateOvertimeHours, getCompanyOvertimeThreshold } from "@/utils/overtimeUtils";
import { Loader2, Check } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { JustificationInput } from "./form/JustificationInput";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

interface NewOvertimeRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userRole: UserRole;
  userDepartment?: string[];
  companyId?: string | null;
}

// Add OvertimeReason type
interface OvertimeReason {
  id: string;
  code: string;
  main_title: string;
  reason: string;
  date_created: string;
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
  const [justification, setJustification] = useState<string>("");
  const [customReasonData, setCustomReasonData] = useState<{
    main_title: string;
    reason_text: string;
  }>({ main_title: "", reason_text: "" });
  const [error, setError] = useState<string | null>(null);
  const [confirmationError, setConfirmationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [pendingSubmitEvent, setPendingSubmitEvent] = useState<React.FormEvent | null>(null);
  const [showBreakTimeConfirm, setShowBreakTimeConfirm] = useState(false);
  const [breakTimeConfirmMsg, setBreakTimeConfirmMsg] = useState<string | null>(null);
  const [pendingBreakTimeSubmit, setPendingBreakTimeSubmit] = useState<null | (() => Promise<void>)>(null);
  const [autoConfirmAfterBreak, setAutoConfirmAfterBreak] = useState(false);
  const [dailyOvertimeError, setDailyOvertimeError] = useState<string | null>(null);
  const [showRealtimeBreakTimeModal, setShowRealtimeBreakTimeModal] = useState(false);
  const [realtimeBreakTimeMsg, setRealtimeBreakTimeMsg] = useState<string | null>(null);
  const [realtimeTotalDayHours, setRealtimeTotalDayHours] = useState<number | null>(null);
  const [adjustedBreakTimeHours, setAdjustedBreakTimeHours] = useState<number | null>(null);
  
  // Debounce the search input to avoid too many requests
  const debouncedSearch = useDebounce(employeeSearch, 300);

  // Sanitize search query to prevent injection
  const sanitizedSearch = useMemo(() => {
    if (!debouncedSearch) return '';
    // Remove characters that could be used for SQL injection
    // but allow hyphens and underscores which are common in names
    return debouncedSearch.replace(/[\\;'\"=*%]/g, '');
  }, [debouncedSearch]);

  // Helper function to format employee ID for display
  const formatEmployeeId = useCallback((emp: User) => {
    return emp?.employee_id ? String(emp.employee_id) : '-';
  }, []);

  // Fetch company threshold
  const { data: companyThreshold } = useQuery({
    queryKey: ['companyThreshold', companyId],
    queryFn: async () => {
      if (!companyId) return null;
      return getCompanyOvertimeThreshold(companyId);
    },
    enabled: !!companyId
  });

  // Fetch overtime reasons for label lookup
  const [overtimeReasons, setOvertimeReasons] = useState<OvertimeReason[]>([]);
  const [reasonsLoading, setReasonsLoading] = useState(false);

  useEffect(() => {
    const fetchReasons = async () => {
      setReasonsLoading(true);
      try {
        const { data, error } = await supabase
          .from('overtime_reasons')
          .select('*')
          .order('main_title', { ascending: true })
          .order('reason', { ascending: true });
        if (!error && data) {
          setOvertimeReasons(data);
        }
      } finally {
        setReasonsLoading(false);
      }
    };
    fetchReasons();
  }, []);

  // Helper to get justification label
  const justificationLabel = useMemo(() => {
    if (customReasonData.main_title && customReasonData.reason_text) {
      return `${customReasonData.main_title}: ${customReasonData.reason_text}`;
    }
    if (!justification) return '-';
    const found = overtimeReasons.find(r => r.id === justification);
    return found ? found.reason : justification;
  }, [justification, customReasonData, overtimeReasons]);

  // Reset form values when modal is opened
  useEffect(() => {
    if (open) {
      // Only reset if the modal is opening
      setSelectedEmployee(null);
      setFromDate('');
      setStartTime('');
      setEndTime('');
      setJustification('');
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

  // Filter employees based on search query (now includes employee_id)
  const filteredEmployees = useMemo(() => {
    if (!sanitizedSearch || !employees) return employees || [];
    const query = sanitizedSearch.toLowerCase();
    return employees.filter(emp => {
      const name = (emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`).toLowerCase();
      const email = (emp.email || '').toLowerCase();
      const empId = formatEmployeeId(emp).toLowerCase();
      return name.includes(query) || email.includes(query) || empId.includes(query);
    });
  }, [employees, sanitizedSearch, formatEmployeeId]);

  // Group filtered employees by department for display
  const groupedEmployees = useMemo(() => {
    if (!filteredEmployees || filteredEmployees.length === 0) return {};
    return filteredEmployees.reduce((acc, employee) => {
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
  }, [filteredEmployees]);

  // Stable refetch callback to prevent unnecessary re-renders
  const handleRefetchEmployees = useCallback(() => {
    refetchEmployees();
  }, [refetchEmployees]);

  // Reset search when the search query changes
  useEffect(() => {
    // Only trigger refetch when sanitizedSearch actually changes and equals debouncedSearch
    if (sanitizedSearch !== debouncedSearch) return;
    
    // Refetch employees when search changes
    handleRefetchEmployees();
  }, [sanitizedSearch, debouncedSearch, handleRefetchEmployees]);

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

  // Real-time daily overtime validation
  useEffect(() => {
    if (!selectedEmployee || !fromDate || !startTime || !endTime) {
      setDailyOvertimeError(null);
      setShowRealtimeBreakTimeModal(false);
      setRealtimeBreakTimeMsg(null);
      setRealtimeTotalDayHours(null);
      setAdjustedBreakTimeHours(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const { hours: inputHours, error: calcError } = calculateOvertimeHours(startTime, endTime);
      if (calcError || !inputHours) {
        setDailyOvertimeError(null);
        setShowRealtimeBreakTimeModal(false);
        setRealtimeBreakTimeMsg(null);
        setRealtimeTotalDayHours(null);
        setAdjustedBreakTimeHours(null);
        return;
      }
      const employeeId = typeof selectedEmployee?.id === 'string' ? selectedEmployee.id : '';
      const formattedDateForQuery = typeof fromDate === 'string' ? fromDate : '';
      const { data: dailyRequests, error: dailyError } = await supabase
        .from('overtime_requests')
        .select('hours, status')
        .eq('employee_id', employeeId)
        .eq('date', formattedDateForQuery);
      if (cancelled) return;
      if (dailyError) {
        setDailyOvertimeError('Could not check daily overtime hours.');
        setShowRealtimeBreakTimeModal(false);
        setRealtimeBreakTimeMsg(null);
        setRealtimeTotalDayHours(null);
        setAdjustedBreakTimeHours(null);
        return;
      }
      // Count both approved and pending requests
      const totalDayHours = (dailyRequests || [])
        .filter((req: { status: string }) => req.status === 'approved' || req.status === 'pending')
        .reduce((sum: number, req: { hours: number }) => sum + Number(req.hours), 0);
      const sum = totalDayHours + inputHours;
      setRealtimeTotalDayHours(sum);
      if (sum < 8) {
        setDailyOvertimeError(null);
        setShowRealtimeBreakTimeModal(false);
        setRealtimeBreakTimeMsg(null);
        setAdjustedBreakTimeHours(null);
      } else if (sum > 8) {
        setDailyOvertimeError(`This employee already has ${totalDayHours} approved or pending hours of overtime on ${fromDate}. The maximum allowed per day is 8 hours.`);
        setShowRealtimeBreakTimeModal(false);
        setRealtimeBreakTimeMsg(null);
        setAdjustedBreakTimeHours(null);
      } else if (sum === 8) {
        setDailyOvertimeError(null);
        setShowRealtimeBreakTimeModal(true);
        setRealtimeBreakTimeMsg(`Total overtime for ${selectedEmployee ? `${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}`.trim() : 'the employee'} on ${fromDate || 'the selected date'} will be exactly 8 hours, so break time of 45 mins will be deducted.`);
        setAdjustedBreakTimeHours(Math.max(Number((inputHours - 0.75).toFixed(2)), 0));
      }
    })();
    return () => { cancelled = true; };
  }, [selectedEmployee, fromDate, startTime, endTime]);

  // Helper functions to extract employee ID and format dates
  const getEmployeeId = useCallback(() => {
    return typeof selectedEmployee?.id === 'string' ? selectedEmployee.id : '';
  }, [selectedEmployee?.id]);

  const getFormattedDate = useCallback((date: any) => {
    return typeof date === 'string' ? date : '';
  }, []);

  const getFormattedDateISO = useCallback((date: any) => {
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      // Validate that the date is actually valid, not just properly formatted
      const [year, month, day] = date.split('-').map(Number);
      const dateObj = new Date(year, month - 1, day);
      
      // Check if the date is valid and not in the future
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (
        dateObj.getFullYear() === year &&
        dateObj.getMonth() === month - 1 &&
        dateObj.getDate() === day &&
        dateObj <= today
      ) {
        return date; // Valid ISO format YYYY-MM-DD
      }
    }
    return new Date(date).toISOString().split('T')[0];
  }, []);

  // Update handleSubmit to accept options for skipping break time check and using adjusted hours
  const handleSubmit = async (
    e?: React.FormEvent,
    options?: { skipBreakTimeCheck?: boolean; adjustedHours?: number }
  ) => {
    if (e) e.preventDefault();
    setError(null);
    // Block if error is present
    if (dailyOvertimeError) {
      setError(dailyOvertimeError);
      return;
    }
    try {
      const hasCustomReason = customReasonData.main_title.trim() && customReasonData.reason_text.trim();
      const hasValidJustification = hasCustomReason || justification.trim();
      if (!selectedEmployee || !fromDate || !startTime || !endTime || !hasValidJustification) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: "Please fill in all required fields"
        });
        return;
      }
      // Always use adjustedBreakTimeHours if set and skipBreakTimeCheck is true
      let adjustedHours = (options?.skipBreakTimeCheck && adjustedBreakTimeHours !== null)
        ? adjustedBreakTimeHours
        : (options?.adjustedHours ?? totalHours);
      // Check daily overtime limit (max 8 hours per day, excluding rejected requests)
      const employeeId = getEmployeeId();
      const formattedDateForQuery = getFormattedDate(fromDate);
      const { data: dailyRequests, error: dailyError } = await supabase
        .from('overtime_requests')
        .select('hours, status')
        .eq('employee_id', employeeId)
        .eq('date', formattedDateForQuery);
      if (dailyError) {
        setError("Could not check daily overtime hours. Please try again.");
        return;
      }
      const totalDayHours = (dailyRequests || [])
        .filter((req: { status: string }) => req.status === 'approved' || req.status === 'pending')
        .reduce((sum: number, req: { hours: number }) => sum + Number(req.hours), 0);
      if (totalDayHours + adjustedHours > 8) {
        setError(`This employee already has ${totalDayHours} approved or pending hours of overtime on ${fromDate}. The maximum allowed per day is 8 hours.`);
        return;
      }
      if (totalDayHours + adjustedHours === 8 && adjustedBreakTimeHours !== null) {
        adjustedHours = adjustedBreakTimeHours;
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
      const hoursNum = adjustedHours;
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
      
      // Format date for consistency
      const formattedDateISO = getFormattedDateISO(fromDate);
      
      // Create employee name from selected employee
      const employeeName = `${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}`.trim();
      
      // Prepare RPC parameters
      const rpcParams = {
        employee_id_param: selectedEmployee.id,
        employee_name_param: employeeName,
        department_param: Array.isArray(selectedEmployee.department) 
          ? selectedEmployee.department[0] || ''
          : selectedEmployee.department || '',
        date_param: formattedDateISO,
        hours_param: adjustedHours,
        start_time_param: startTime,
        end_time_param: endTime,
        created_by_id_param: user?.id || null,
        created_by_name_param: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || null,
        created_by_role_param: user?.role || null,
        status_param: user?.role === 'super_admin' ? 'approved' : 'pending'
      };

      // Add justification parameters based on reason mode
      const hasCustomReasonData = customReasonData.main_title.trim() && customReasonData.reason_text.trim();
      
      if (hasCustomReasonData) {
        // Using custom reason - let RPC function handle the insertion
        Object.assign(rpcParams, {
          justification_param: null,
          other_reason_main_title_param: customReasonData.main_title,
          other_reason_text_param: customReasonData.reason_text
        });
      } else {
        // Using predefined reason
        Object.assign(rpcParams, {
          justification_param: justification,
          other_reason_main_title_param: null,
          other_reason_text_param: null
        });
      }
      
      console.debug('Calling add_employee_overtime RPC with params:', rpcParams);
      
      // Call the RPC function
      const { error: rpcError } = await supabase.rpc('add_employee_overtime', rpcParams);
      
      if (rpcError) {
        console.error('RPC Error:', rpcError);
        
        // Fallback to direct insertion if RPC fails
        console.log('RPC failed, attempting direct insertion...');
        
        // For fallback, we need to handle custom reasons ourselves
        let justificationId = justification;
        
        if (hasCustomReasonData) {
          try {
            const { data: newReasonData, error: reasonError } = await supabase
              .from('overtime_reasons')
              .insert({
                code: `CUSTOM_${Date.now()}`,
                main_title: customReasonData.main_title,
                reason: customReasonData.reason_text.trim()
              })
              .select('id')
              .single();
              
            if (reasonError) {
              console.error('Error inserting custom reason:', reasonError);
              setError(`Failed to create custom reason: ${reasonError.message}`);
              return;
            }
            
            justificationId = newReasonData?.id;
          } catch (error) {
            console.error('Error creating custom reason:', error);
            setError('Failed to create custom reason');
            return;
          }
        }
        
        const overtimeData = {
          employee_id: selectedEmployee.id,
          employee_name: employeeName,
          department: Array.isArray(selectedEmployee.department) 
            ? selectedEmployee.department[0] || ''
            : selectedEmployee.department || '',
          date: formattedDateISO,
          hours: adjustedHours,
          start_time: startTime,
          end_time: endTime,
          justification: justificationId,
          status: user?.role === 'super_admin' ? 'approved' : 'pending',
          submitted_at: new Date().toISOString(),
          vp_approval_required: overMax,
          created_by_id: user?.id || null,
          created_by_name: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || null,
          created_by_role: user?.role || null,
        };
        
        const { error: insertError } = await supabase
          .from('overtime_requests')
          .insert(overtimeData);
          
        if (insertError) {
          console.error('Direct insertion also failed:', insertError);
          setError(`Failed to submit overtime request: ${insertError.message}`);
          return;
        }
      }
      
      console.debug('Overtime request submitted successfully');
      
      // Reset form values
      setSelectedEmployee(null);
      setFromDate('');
      setStartTime('');
      setEndTime('');
      setJustification('');
      setCustomReasonData({ main_title: "", reason_text: "" });
      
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

  // Helper to actually submit with the correct hours
  const handleSubmitWithAdjustedHours = async (adjustedHours: number) => {
    // Parse times for validation
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    // ... (rest of validation and submission logic, replacing totalHours with adjustedHours)
    // ...
    // Format date for consistency
    const formattedDateISO = getFormattedDateISO(fromDate);
    // Create employee name from selected employee
    const employeeName = `${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}`.trim();
    // Prepare RPC parameters
    const rpcParams = {
      employee_id_param: selectedEmployee.id,
      employee_name_param: employeeName,
      department_param: Array.isArray(selectedEmployee.department) 
        ? selectedEmployee.department[0] || ''
        : selectedEmployee.department || '',
      date_param: formattedDateISO,
      hours_param: adjustedHours, // Use adjusted hours
      start_time_param: startTime,
      end_time_param: endTime,
      created_by_id_param: user?.id || null,
      created_by_name_param: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || null,
      created_by_role_param: user?.role || null,
      status_param: user?.role === 'super_admin' ? 'approved' : 'pending'
    };
    // ...
    // For fallback direct insertion:
    const overtimeData = {
      employee_id: selectedEmployee.id,
      employee_name: employeeName,
      department: Array.isArray(selectedEmployee.department) 
        ? selectedEmployee.department[0] || ''
        : selectedEmployee.department || '',
      date: formattedDateISO,
      hours: adjustedHours, // Use adjusted hours
      start_time: startTime,
      end_time: endTime,
      justification: justification,
      status: user?.role === 'super_admin' ? 'approved' : 'pending',
      submitted_at: new Date().toISOString(),
      vp_approval_required: overMax,
      created_by_id: user?.id || null,
      created_by_name: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || null,
      created_by_role: user?.role || null,
    };
    // ... (rest of the submission logic, as before)
    // After successful submission, reset break time modal state
    setShowBreakTimeConfirm(false);
    setBreakTimeConfirmMsg(null);
    setPendingBreakTimeSubmit(null);
  };

  // New: Handler for confirmation modal
  const handleConfirmSubmit = async () => {
    if (pendingSubmitEvent) {
      await handleSubmit(pendingSubmitEvent);
      setConfirmationOpen(false);
      onOpenChange(false); // Close the main modal as well
      setPendingSubmitEvent(null);
    }
  };

  // Effect to auto-confirm the confirmation modal after break time modal
  useEffect(() => {
    if (autoConfirmAfterBreak && confirmationOpen) {
      // Simulate clicking the confirm button of the confirmation modal
      (async () => {
        setSubmitting(true);
        setConfirmationError(null);
        try {
          await handleSubmit(undefined, { skipBreakTimeCheck: true, adjustedHours: 7.25 - ((await supabase
            .from('overtime_requests')
            .select('hours, status')
            .eq('employee_id', selectedEmployee?.id)
            .eq('date', fromDate)).data || [])
            .filter((req: { status: string }) => req.status !== 'rejected')
            .reduce((sum: number, req: { hours: number }) => sum + Number(req.hours), 0) });
          setConfirmationOpen(false);
        } catch (err: any) {
          setConfirmationError(err?.message || 'Failed to submit request.');
        } finally {
          setSubmitting(false);
          setAutoConfirmAfterBreak(false);
        }
      })();
    }
  }, [autoConfirmAfterBreak, confirmationOpen, pendingSubmitEvent]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-full max-w-2xl h-[90vh] max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>New Overtime Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 h-full overflow-y-auto px-4 pb-4">
            {/* Employee Dropdown - Combined select and search in one component */}
            <div>
              <label className="block mb-2 text-sm font-medium">Employee</label>
              <Select
                value={selectedEmployee?.id || ''}
                onValueChange={(value) => {
                  const employee = employees.find(emp => emp.id === value);
                  if (employee) {
                    setSelectedEmployee(employee);
                  }
                }}
              >
                <SelectTrigger className="w-full h-11">
                  <SelectValue placeholder="Select employee...">
                    {selectedEmployee && (
                      <div className="flex items-center justify-between w-full">
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-1 rounded min-w-[60px] text-left">{formatEmployeeId(selectedEmployee)}</span>
                          <span className="truncate">{selectedEmployee.firstName || ''} {selectedEmployee.lastName || ''}</span>
                        </span>
                        <span className="ml-2 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          {(overtimeStats[selectedEmployee.id] || 0).toFixed(1)}h this month
                        </span>
                      </div>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-[350px] overflow-y-auto scrollbar-hide">
                  {/* Search bar at the top of the dropdown - now triggers server-side search */}
                  <div className="sticky top-0 z-10 bg-background p-3 border-b shadow-sm">
                    <Input
                      placeholder="Search employees by name or email..."
                      value={employeeSearch}
                      onChange={e => setEmployeeSearch(e.target.value)}
                      className="w-full h-9"
                    />
                  </div>

                  {employeesStatus === "pending" || isRefetching ? (
                    <div className="flex items-center justify-center p-6">
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                      <span className="ml-2 text-sm text-muted-foreground">Searching employees...</span>
                    </div>
                  ) : Object.keys(groupedEmployees).length === 0 ? (
                    <div className="p-6 text-center text-muted-foreground text-sm">
                      {employeeSearch ? "No employees match your search" : "No employees found"}
                    </div>
                  ) : (
                    <div className="max-h-[250px] overflow-y-auto">
                      {Object.entries(groupedEmployees).map(([department, empList]) => (
                        <SelectGroup key={department}>
                          <SelectLabel className="text-xs font-semibold text-muted-foreground px-3 py-2 bg-muted/50">
                            {department} ({empList.length})
                          </SelectLabel>
                          {empList.map((emp, index) => {
                            const isLast = index === empList.length - 1 && 
                                           department === Object.keys(groupedEmployees)[Object.keys(groupedEmployees).length - 1];
                            return (
                              <div key={emp.id} ref={isLast ? lastEmployeeRef : null}>
                                <SelectItem value={emp.id} className="px-3 py-3 pl-10" key={emp.id}>
                                  <div className="flex items-center gap-2 w-full">
                                    <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-1 rounded min-w-[60px] text-left">{formatEmployeeId(emp)}</span>
                                    <span className="font-small break-words whitespace-normal max-w-xs">{emp.name}</span>
                                  </div>
                                </SelectItem>
                              </div>
                            );
                          })}
                        </SelectGroup>
                      ))}
                    </div>
                  )}
                  
                  {isFetchingNextPage && (
                    <div className="flex items-center justify-center p-3 border-t bg-muted/30">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      <span className="text-sm">Loading more...</span>
                    </div>
                  )}
                  
                  {!isFetchingNextPage && hasNextPage && employees.length > 0 && (
                    <div className="p-3 text-center text-xs text-muted-foreground border-t bg-muted/20">
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>
            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block mb-2 text-sm font-medium">From Date</label>
                <Input 
                  type="date" 
                  value={fromDate} 
                  onChange={(e) => setFromDate(e.target.value)}
                  className="h-11"
                  // Allow selecting from yesterday onwards (no max)
                  min={(() => {
                    const today = new Date();
                    const yesterday = new Date(today);
                    yesterday.setDate(today.getDate() - 1);
                    return yesterday.toISOString().split('T')[0];
                  })()}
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
                Employee has crossed {companyThreshold} hours for the month. {
                  user?.role !== 'super_admin' 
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
              onClick={e => {
                setPendingSubmitEvent(e);
                setConfirmationOpen(true);
                setConfirmationError(null);
              }}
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
      {/* Confirmation Modal */}
      <AlertDialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
        <AlertDialogContent className="max-w-sm bg-background dark:bg-zinc-900 border border-border dark:border-zinc-700 text-foreground dark:text-zinc-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground dark:text-zinc-100">Confirm Submission</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground dark:text-zinc-300">
              Please review your overtime request details before submitting:
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2"><span className="font-medium">Employee:</span> {selectedEmployee ? `${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}` : '-'}</div>
                <div className="flex items-center gap-2"><span className="font-medium">Date:</span> {fromDate || '-'}</div>
                <div className="flex items-center gap-2"><span className="font-medium">Start Time:</span> {startTime || '-'}</div>
                <div className="flex items-center gap-2"><span className="font-medium">End Time:</span> {endTime || '-'}</div>
                <div className="flex items-center gap-2"><span className="font-medium">Total Hours:</span> {totalHours || '-'}</div>
                <div className="flex items-center gap-2"><span className="font-medium">Justification:</span> {justificationLabel}</div>
                {selectedEmployee && selectedEmployee.department && (
                  <div className="flex items-center gap-2"><span className="font-medium">Department:</span> {Array.isArray(selectedEmployee.department) ? selectedEmployee.department.join(', ') : selectedEmployee.department}</div>
                )}
                {confirmationError && (
                  <div className="text-red-600 text-sm mt-2">{confirmationError}</div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="secondary" type="button" disabled={submitting}>Cancel</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="default" type="button" onClick={async () => {
                setSubmitting(true);
                setConfirmationError(null);
                setConfirmationOpen(false);
                onOpenChange(false); // Close the main modal immediately
                sonnerToast("Overtime request submitted successfully"); // Show toast immediately
                try {
                  await handleSubmit(undefined, { skipBreakTimeCheck: true });
                } catch (err: any) {
                  setConfirmationError(err?.message || 'Failed to submit request.');
                } finally {
                  setSubmitting(false);
                }
              }} autoFocus disabled={submitting}>
                {submitting ? 'Submitting...' : 'Confirm'}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Break Time Confirmation Modal */}
      <AlertDialog open={showBreakTimeConfirm} onOpenChange={setShowBreakTimeConfirm}>
        <AlertDialogContent className="max-w-sm bg-background dark:bg-zinc-900 border border-border dark:border-zinc-700 text-foreground dark:text-zinc-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground dark:text-zinc-100">Break Time Adjustment</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground dark:text-zinc-300">
              {breakTimeConfirmMsg}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="secondary" type="button" onClick={() => setShowBreakTimeConfirm(false)}>Cancel</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="default" type="button" onClick={async () => {
                setShowBreakTimeConfirm(false);
                setAutoConfirmAfterBreak(false);
                if (adjustedBreakTimeHours !== null) {
                  await handleSubmit(undefined, { skipBreakTimeCheck: true, adjustedHours: adjustedBreakTimeHours });
                  setAdjustedBreakTimeHours(null);
                }
              }} autoFocus>
                Confirm
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Real-time Break Time Modal */}
      <AlertDialog open={showRealtimeBreakTimeModal} onOpenChange={setShowRealtimeBreakTimeModal}>
        <AlertDialogContent className="max-w-sm bg-background dark:bg-zinc-900 border border-border dark:border-zinc-700 text-foreground dark:text-zinc-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground dark:text-zinc-100">Break Time Adjustment</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground dark:text-zinc-300">
              {realtimeBreakTimeMsg}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="secondary" type="button" onClick={() => setShowRealtimeBreakTimeModal(false)}>Cancel</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="default" type="button" onClick={() => setShowRealtimeBreakTimeModal(false)} autoFocus>
                OK
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default NewOvertimeRequestModal;

// Add this at the bottom of the file (outside the component)
if (typeof window !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    .scrollbar-hide::-webkit-scrollbar-button { display: none; }
    .scrollbar-hide::-webkit-scrollbar { width: 8px; }
    .scrollbar-hide { scrollbar-width: thin; }
    .scrollbar-hide::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 4px; }
  `;
  document.head.appendChild(style);
}
