import React, { useMemo, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useEmployeeShiftData } from '@/hooks/useEmployeeShiftData';
import { EmployeeShiftSkeleton } from '@/components/ui/SkeletonLoader';
import { hasShiftWorkingHoursForDate } from '@/utils/shiftFormUtils';
import { DayTimeDeduction } from '@/types';
import ShiftInfoTable from './ShiftInfoTable';
// logger removed

interface EmployeeShiftInfoProps {
  employeeId: string | null;
  employeeName?: string;
  otDate?: string; // OT date in YYYY-MM-DD format
  className?: string;
  onShiftSelectionNeeded?: (needed: boolean) => void;
  onShiftDataLoaded?: (hasWorkingHours: boolean) => void;
}

// Type guard to validate DayTimeDeduction structure
function isValidDayTimeDeduction(data: unknown): data is DayTimeDeduction[] {
  if (!Array.isArray(data)) return false;
  return data.every(item => 
    typeof item === 'object' && 
    item !== null &&
    'day' in item &&
    'start_time' in item &&
    'end_time' in item &&
    'break_hrs' in item
  );
}

export const EmployeeShiftInfo: React.FC<EmployeeShiftInfoProps> = ({
  employeeId,
  otDate,
  className = '',
  onShiftSelectionNeeded,
  onShiftDataLoaded
}) => {
  // Simple cached hook - replaces all manual loading logic
  const { data: shiftData, isLoading: loading, error } = useEmployeeShiftData(employeeId, otDate);
  
  const displayError = error ? 'Failed to load shift information' : 
    (!shiftData && employeeId && !loading ? 'No active shift assignment found' : null);

  // Check if shift has working hours for the OT date
  const hasWorkingHoursForDate = useMemo(() => {
    if (!shiftData?.shifts?.day_time_deduction || !otDate) return false;
    
    // Validate and convert the day_time_deduction to DayTimeDeduction[]
    const dayTimeDeduction = shiftData.shifts.day_time_deduction;
    if (!isValidDayTimeDeduction(dayTimeDeduction)) return false;
    
    return hasShiftWorkingHoursForDate(dayTimeDeduction, otDate);
  }, [shiftData, otDate]);

  // Notify parent component when shift selection is needed
  useEffect(() => {
    if (onShiftSelectionNeeded && !loading && employeeId && otDate) {
      const needsShiftSelection = !shiftData?.shifts;
      onShiftSelectionNeeded(needsShiftSelection);
    }
  }, [shiftData, loading, employeeId, otDate, onShiftSelectionNeeded]);

  // Notify parent when shift data is loaded and working hours status is known
  useEffect(() => {
    if (onShiftDataLoaded && !loading && employeeId) {
      // Only signal that shift data has loaded when there's an actual employee
      onShiftDataLoaded(true);
    }
  }, [loading, onShiftDataLoaded, employeeId]);

  // Don't render if no employee is selected
  if (!employeeId) {
    return null;
  }

  return (
    <div className={`${className} w-full`}>
        {loading ? (
          <EmployeeShiftSkeleton />
        ) : displayError ? (
          <div className="flex items-center gap-2 py-1">
            <AlertTriangle className="h-4 w-4 text-amber-500 dark:text-amber-400" />
            <span className="text-xs text-amber-600 dark:text-amber-400">{displayError}</span>
          </div>
        ) : shiftData?.shifts ? (
          <div className="w-full space-y-2">
            {/* Use the new reusable ShiftInfoTable component */}
            <ShiftInfoTable 
              shiftData={{
                name: shiftData.shifts.name,
                day_time_deduction: isValidDayTimeDeduction(shiftData.shifts.day_time_deduction) 
                  ? shiftData.shifts.day_time_deduction 
                  : []
              }}
              otDate={otDate || ''}
              showNoWorkingHoursMessage={!hasWorkingHoursForDate}
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 py-1">
            <AlertTriangle className="h-4 w-4 text-amber-500 dark:text-amber-400" />
            <span className="text-xs text-amber-600 dark:text-amber-400">No active shift assignment found for this employee</span>
          </div>
        )}
    </div>
  );
};

export default EmployeeShiftInfo;