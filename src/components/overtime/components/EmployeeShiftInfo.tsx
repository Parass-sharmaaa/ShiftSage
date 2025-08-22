import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useEmployeeShiftData } from '@/hooks/useEmployeeShiftData';
import { EmployeeShiftSkeleton } from '@/components/ui/SkeletonLoader';
import { hasShiftWorkingHoursForDate } from '@/utils/shiftFormUtils';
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
  const hasWorkingHoursForDate = React.useMemo(() => {
    if (!shiftData?.shifts?.day_time_deduction || !otDate) return false;
    return hasShiftWorkingHoursForDate(shiftData.shifts.day_time_deduction, otDate);
  }, [shiftData, otDate]);

  // Notify parent component when shift selection is needed
  React.useEffect(() => {
    if (onShiftSelectionNeeded && !loading && employeeId && otDate) {
      const needsShiftSelection = !shiftData?.shifts;
      onShiftSelectionNeeded(needsShiftSelection);
    }
  }, [shiftData, loading, employeeId, otDate, onShiftSelectionNeeded]);

  // Notify parent when shift data is loaded and working hours status is known
  React.useEffect(() => {
    if (onShiftDataLoaded && !loading) {
      // Always signal that shift data has loaded, regardless of content
      // This fixes the "Please wait for shift information to load" error
      onShiftDataLoaded(true);
    }
  }, [loading, onShiftDataLoaded]);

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
              shiftData={shiftData.shifts}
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