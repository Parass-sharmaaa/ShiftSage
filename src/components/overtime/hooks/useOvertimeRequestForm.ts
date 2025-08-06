import { useState, useCallback, useMemo, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getCompanyOvertimeThreshold, calculateShiftBasedOvertimeHours } from "@/utils/overtimeUtils";
import { User } from "@/types";
import { toast as sonnerToast } from "sonner";
import { isPublicHoliday, isEffectivePublicHoliday } from "@/utils/dateTimeHelpers";
import { useAuth } from "@/contexts/auth/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useDailyOvertimeRecords } from "@/hooks/useQueryHooks";

interface OvertimeReason {
  id: string;
  code: string;
  main_title: string;
  reason: string;
  date_created: string;
}

interface CustomReasonData {
  main_title: string;
  reason_text: string;
}

interface UseOvertimeRequestFormProps {
  onSuccess?: () => void;
  companyId?: string | null;
}

export function useOvertimeRequestForm({ onSuccess, companyId }: UseOvertimeRequestFormProps = {}) {
  // Form state
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [fromDate, setFromDate] = useState<string>("");
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [justification, setJustification] = useState<string>("");
  const [customReasonData, setCustomReasonData] = useState<CustomReasonData>({ main_title: "", reason_text: "" });
  const [error, setError] = useState<string | null>(null);
  const [confirmationError, setConfirmationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [pendingSubmitEvent, setPendingSubmitEvent] = useState<React.FormEvent | null>(null);
  const [showBreakTimeConfirm, setShowBreakTimeConfirm] = useState(false);
  const [breakTimeConfirmMsg, setBreakTimeConfirmMsg] = useState<string | null>(null);
  const [autoConfirmAfterBreak, setAutoConfirmAfterBreak] = useState(false);
  const [dailyOvertimeError, setDailyOvertimeError] = useState<string | null>(null);
  const [showRealtimeBreakTimeModal, setShowRealtimeBreakTimeModal] = useState(false);
  const [realtimeBreakTimeMsg, setRealtimeBreakTimeMsg] = useState<string | null>(null);
  const [adjustedBreakTimeHours, setAdjustedBreakTimeHours] = useState<number | null>(null);
  const [overtimeReasons, setOvertimeReasons] = useState<OvertimeReason[]>([]);
  
  // Get current user from auth context
  const { user } = useAuth();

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
  useEffect(() => {
    const fetchReasons = async () => {
      try {
        const { data, error } = await supabase
          .from('overtime_reasons')
          .select('*')
          .order('main_title', { ascending: true })
          .order('reason', { ascending: true });
        if (!error && data) {
          setOvertimeReasons(data);
        }
      } catch {
        // Error handling silently fails here, could be improved
      }
    };
    fetchReasons();
  }, []);

  // Fetch daily overtime records directly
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
    
    // Process all dates in the response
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

  // Calculate total hours for this request with shift-based logic
  const totalHours = useMemo(() => {
    if (!startTime || !endTime || !selectedEmployee || !fromDate) return 0;
    
    // For now, return 0 and handle async calculation in the real-time validation
    // The actual calculation will be done in the useEffect below
    return 0;
  }, [startTime, endTime, selectedEmployee, fromDate]);

  // Check if selected employee is over max hours
  const overMax = selectedEmployee && overtimeStats[selectedEmployee.id] + totalHours > (companyThreshold || 104);

  // Helper to get justification label
  const justificationLabel = useMemo(() => {
    if (customReasonData.main_title && customReasonData.reason_text) {
      return `${customReasonData.main_title}: ${customReasonData.reason_text}`;
    }
    if (!justification) return '-';
    const found = overtimeReasons.find(r => r.id === justification);
    return found ? found.reason : justification;
  }, [justification, customReasonData, overtimeReasons]);

  // Reset form values
  const resetForm = useCallback(() => {
    setSelectedEmployee(null);
    setFromDate('');
    setStartTime('');
    setEndTime('');
    setJustification('');
    setError(null);
    setCustomReasonData({ main_title: "", reason_text: "" });
  }, []);

  // Helper functions
  const getEmployeeId = useCallback(() => {
    return typeof selectedEmployee?.id === 'string' ? selectedEmployee.id : '';
  }, [selectedEmployee?.id]);

  const getFormattedDate = useCallback((date: unknown) => {
    return typeof date === 'string' ? date : '';
  }, []);

  const getFormattedDateISO = useCallback((date: unknown) => {
    // First, ensure we're working with a string
    if (typeof date !== 'string') {
      return new Date().toISOString().split('T')[0]; // Default to today if invalid
    }
    
    // Validate the date format strictly (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return new Date().toISOString().split('T')[0]; // Default to today if invalid format
    }
    
    // Validate that the date is actually valid, not just properly formatted
    const [year, month, day] = date.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    
    // Calculate today and yesterday once for reuse
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Calculate yesterday once and reuse
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Ensure the date components match what was parsed (validates actual date)
    if (
      dateObj.getFullYear() === year &&
      dateObj.getMonth() === month - 1 &&
      dateObj.getDate() === day &&
      (dateObj >= yesterday) // Allow yesterday or today or future dates
    ) {
      return date; // Valid ISO format YYYY-MM-DD
    }
    
    // If we get here, the date was invalid or too far in the past
    return yesterday.toISOString().split('T')[0]; // Default to yesterday as minimum
  }, []);

  // Real-time daily overtime validation with working hours and shift-based logic
  useEffect(() => {
    if (!selectedEmployee || !fromDate || !startTime || !endTime) {
      setDailyOvertimeError(null);
      setShowRealtimeBreakTimeModal(false);
      setRealtimeBreakTimeMsg(null);
      return;
    }
    
    let cancelled = false;
    
    (async () => {
      // Use working hours validation with company ID
      const shiftValidation = await calculateShiftBasedOvertimeHours(
        startTime, 
        endTime, 
        selectedEmployee, 
        fromDate,
        companyId || undefined
      );
      
      if (cancelled) return;
      
      if (!shiftValidation.isAllowed) {
        setDailyOvertimeError(shiftValidation.reason || 'Overtime not allowed for this shift and time');
        setShowRealtimeBreakTimeModal(false);
        setRealtimeBreakTimeMsg(null);
        return;
      }
      
      const inputHours = shiftValidation.hours;
      if (!inputHours) {
        setDailyOvertimeError(null);
        setShowRealtimeBreakTimeModal(false);
        setRealtimeBreakTimeMsg(null);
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
        return;
      }
      
      // Count both approved and pending requests
      const totalDayHours = (dailyRequests || [])
        .filter((req: { status: string }) => req.status === 'approved' || req.status === 'pending')
        .reduce((sum: number, req: { hours: number }) => sum + Number(req.hours), 0);
        
      const sum = totalDayHours + inputHours;
      
      // Global override: Effective public holidays - no break deduction
      const isEffectiveHoliday = await isEffectivePublicHoliday(fromDate, selectedEmployee.shift, companyId || undefined);
      if (isEffectiveHoliday) {
        setDailyOvertimeError(null);
        setShowRealtimeBreakTimeModal(false);
        setRealtimeBreakTimeMsg(null);
        setAdjustedBreakTimeHours(null);
        return;
      }
      
      // Legacy override: Public holidays (for backward compatibility)
      const isHoliday = await isPublicHoliday(fromDate, companyId || undefined);
      if (isHoliday) {
        setDailyOvertimeError(null);
        setShowRealtimeBreakTimeModal(false);
        setRealtimeBreakTimeMsg(null);
        setAdjustedBreakTimeHours(null);
        return;
      }
      
      // Break deduction logic - now based on flexible shift configuration
      if (sum >= 8) {
        const breakDeduction = selectedEmployee.shift === 'day' ? 1.0 : 0.75;
        const breakTimeText = selectedEmployee.shift === 'day' ? '1 hour' : '45 mins';
        setDailyOvertimeError(null);
        setShowRealtimeBreakTimeModal(true);
        setRealtimeBreakTimeMsg(`Total overtime for ${selectedEmployee ? `${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}`.trim() : 'the employee'} on ${fromDate || 'the selected date'} will be ${sum} hours, so break time of ${breakTimeText} will be deducted.`);
        setAdjustedBreakTimeHours(Math.max(Number((inputHours - breakDeduction).toFixed(2)), 0));
      } else {
        setDailyOvertimeError(null);
        setShowRealtimeBreakTimeModal(false);
        setRealtimeBreakTimeMsg(null);
        setAdjustedBreakTimeHours(null);
      }
    })();
    
    return () => { cancelled = true; };
  }, [selectedEmployee, fromDate, startTime, endTime, companyId]);

  // Submit handler
  const handleSubmit = useCallback(async (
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
        return;
      }
      
      // Use adjusted hours if provided
      let adjustedHours = (options?.skipBreakTimeCheck && adjustedBreakTimeHours !== null)
        ? adjustedBreakTimeHours
        : (options?.adjustedHours ?? totalHours);
        
      // Check daily overtime limit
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
        
      // Global override: Effective public holidays - no break deduction
      const isEffectiveHoliday = await isEffectivePublicHoliday(fromDate, selectedEmployee.shift, companyId || undefined);
      if (isEffectiveHoliday) {
        // No break deduction for effective public holidays
      } else {
        // Legacy override: Public holidays (for backward compatibility)
        const isHoliday = await isPublicHoliday(fromDate, companyId || undefined);
        if (isHoliday) {
          // No break deduction for public holidays
        } else {
          // Break deduction logic - now based on flexible shift configuration
          if (totalDayHours + adjustedHours >= 8 && adjustedBreakTimeHours !== null) {
            adjustedHours = adjustedBreakTimeHours;
          }
        }
      }

      // Time validation
      const [startHour, startMin] = startTime.split(':').map(Number);
      const [endHour, endMin] = endTime.split(':').map(Number);
      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;
      
      if (startMinutes === endMinutes || (endMinutes > startMinutes && endMinutes - startMinutes < 30)) {
        setError("Minimum overtime duration is 30 minutes");
        return;
      }

      // Validate hours are within bounds
      if (isNaN(adjustedHours) || adjustedHours <= 0 || adjustedHours > 24) {
        setError("Invalid overtime hours (must be between 0 and 24)");
        return;
      }

      // Date validation
      const selectedDate = new Date(fromDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      // Today validation - ensure start time hasn't passed
      if (selectedDate.getTime() === today.getTime()) {
        const now = new Date();
        const currentTimeInMinutes = now.getHours() * 60 + now.getMinutes();
        
        if (startMinutes < currentTimeInMinutes) {
          setError("Cannot create overtime request for a time that has already passed");
          return;
        }
      } else if (selectedDate.getTime() === yesterday.getTime()) {
        // Yesterday is acceptable
      } else if (selectedDate < yesterday) {
        setError("Cannot create overtime request for dates more than 1 day in the past");
        return;
      }

      setSubmitting(true);
      
      // Format data for submission
      const formattedDateISO = getFormattedDateISO(fromDate);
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
        status_param: user?.role === 'super_admin' ? 'approved' : 'pending',
        // Add approver details when super_admin auto-approves
        approver_id_param: user?.role === 'super_admin' ? user?.id : null,
        approver_name_param: user?.role === 'super_admin' ? (user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()) : null,
        approver_comment_param: user?.role === 'super_admin' ? 'Approved' : null
      };

      // Add justification parameters
      const hasCustomReasonData = customReasonData.main_title.trim() && customReasonData.reason_text.trim();
      
      if (hasCustomReasonData) {
        Object.assign(rpcParams, {
          justification_param: null,
          other_reason_main_title_param: customReasonData.main_title,
          other_reason_text_param: customReasonData.reason_text
        });
      } else {
        Object.assign(rpcParams, {
          justification_param: justification,
          other_reason_main_title_param: null,
          other_reason_text_param: null
        });
      }
      
      // Submit via RPC
      const { error: rpcError } = await supabase.rpc('add_employee_overtime', rpcParams);
      
      // Fallback to direct insertion if needed
      if (rpcError) {
        let justificationId = justification;
        
        if (hasCustomReasonData) {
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
            setError(`Failed to create custom reason: ${reasonError.message}`);
            return;
          }
          
          justificationId = newReasonData?.id;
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
          // Add approver details when super_admin auto-approves
          approver_id: user?.role === 'super_admin' ? user?.id : null,
          approver_name: user?.role === 'super_admin' ? (user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()) : null,
          approver_comment: user?.role === 'super_admin' ? 'Approved' : null
        };
        
        const { error: insertError } = await supabase
          .from('overtime_requests')
          .insert(overtimeData);
          
        if (insertError) {
          setError(`Failed to submit overtime request: ${insertError.message}`);
          return;
        }
      }
      
      // Success handling
      resetForm();
      sonnerToast("Overtime request submitted successfully");

      // Warning for threshold exceeded
      if (overMax) {
        sonnerToast(`Overtime Threshold Exceeded: This request exceeds the company's overtime threshold of ${companyThreshold} hours. ${
            user?.role !== 'super_admin' 
              ? 'It will require Super Admin approval.' 
              : 'As a Super Admin, your request will be auto-approved.'
        }`);
      }
      
      if (onSuccess) onSuccess();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit request';
      setError(errorMessage);
      sonnerToast("Error: Failed to submit overtime request");
    } finally {
      setSubmitting(false);
    }
  }, [
    adjustedBreakTimeHours, 
    companyId,
    companyThreshold, 
    customReasonData, 
    dailyOvertimeError, 
    fromDate, 
    getEmployeeId, 
    getFormattedDate, 
    getFormattedDateISO, 
    justification, 
    onSuccess, 
    overMax, 
    resetForm, 
    selectedEmployee, 
    startTime, 
    endTime, 
    totalHours, 
    user
  ]);

  return {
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
    setError,
    confirmationError,
    setConfirmationError,
    submitting,
    setSubmitting,
    confirmationOpen,
    setConfirmationOpen,
    pendingSubmitEvent,
    setPendingSubmitEvent,
    showBreakTimeConfirm,
    setShowBreakTimeConfirm,
    breakTimeConfirmMsg,
    setBreakTimeConfirmMsg,
    autoConfirmAfterBreak,
    setAutoConfirmAfterBreak,
    dailyOvertimeError,
    showRealtimeBreakTimeModal,
    setShowRealtimeBreakTimeModal,
    realtimeBreakTimeMsg,
    adjustedBreakTimeHours,
    totalHours,
    overMax,
    justificationLabel,
    overtimeReasons,
    overtimeStats,
    // Functions
    resetForm,
    handleSubmit
  };
} 