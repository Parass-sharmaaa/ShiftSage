import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Clock, Coffee, AlertTriangle } from 'lucide-react';
import { useEmployeeShiftData } from '@/hooks/useEmployeeShiftData';
import { EmployeeShiftSkeleton } from '@/components/ui/SkeletonLoader';
import { getShiftDetailsForDay } from '@/utils/shiftFormUtils';
import logger from '@/lib/logger';



interface EmployeeShiftInfoProps {
  employeeId: string | null;
  otDate?: string; // OT date in YYYY-MM-DD format
  className?: string;
}

export const EmployeeShiftInfo: React.FC<EmployeeShiftInfoProps> = ({
  employeeId,
  otDate,
  className = ''
}) => {
  // Simple cached hook - replaces all manual loading logic
  const { data: shiftData, isLoading: loading, error } = useEmployeeShiftData(employeeId);
  
  const displayError = error ? 'Failed to load shift information' : 
    (!shiftData && employeeId && !loading ? 'No active shift assignment found' : null);

  // Don't render if no employee is selected
  if (!employeeId) {
    return null;
  }

  // Format time for display (HH:MM format)
  const formatTime = (time: string): string => {
    if (!time) return '--:--';
    // Handle both HH:MM:SS and HH:MM formats
    const timeParts = time.split(':');
    return `${timeParts[0]}:${timeParts[1]}`;
  };

  // Format break hours for display
  const formatBreakHours = (breakHrs: number | null): string => {
    if (breakHrs === null || breakHrs === undefined) return 'Not specified';
    if (breakHrs === 0) return 'No break';
    return `${breakHrs} hour${breakHrs === 1 ? '' : 's'}`;
  };

  // Calculate shift duration
  const calculateShiftDuration = (startTime: string, endTime: string): string => {
    if (!startTime || !endTime) return '--';
    
    try {
      const start = new Date(`1970-01-01T${startTime}`);
      const end = new Date(`1970-01-01T${endTime}`);
      
      // Handle overnight shifts
      if (end < start) {
        end.setDate(end.getDate() + 1);
      }
      
      const diffMs = end.getTime() - start.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      
      return `${diffHours.toFixed(1)} hours`;
    } catch (error) {
      logger.error('Error calculating shift duration:', error);
      return '--';
    }
  };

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
          <div className="w-full rounded-md border border-slate-200 dark:border-slate-600 overflow-hidden">
            <div className="w-full">
              <table className="w-full table-fixed text-xs whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-600">
                  <th className="px-1.5 py-1 text-left text-[11px] font-medium text-slate-700 dark:text-slate-300">Shift</th>
                  <th className="px-1.5 py-1 text-left text-[11px] font-medium text-slate-700 dark:text-slate-300">Timing</th>
                  <th className="px-1.5 py-1 text-left text-[11px] font-medium text-slate-700 dark:text-slate-300">Duration</th>
                  <th className="px-1.5 py-1 text-left text-[11px] font-medium text-slate-700 dark:text-slate-300">Break</th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white dark:bg-slate-800/50">
                  <td className="px-1.5 py-1.5">
                    <Badge variant="secondary" className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600 text-[11px]">
                      {shiftData.shifts.name}
                    </Badge>
                  </td>
                  <td className="px-1.5 py-1.5">
                    <div className="flex items-center gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                      <Clock className="h-3 w-3 text-slate-600 dark:text-slate-400" />
                      <span>
                        {(() => {
                          const otDateObj = otDate ? new Date(otDate) : new Date();
                          const shiftForDate = getShiftDetailsForDay(shiftData.shifts.day_time_deduction, otDateObj);
                          if (shiftForDate) {
                            return `${formatTime(shiftForDate.start_time)} - ${formatTime(shiftForDate.end_time)}`;
                          }
                          return 'No schedule';
                        })()}
                      </span>
                    </div>
                  </td>
                  <td className="px-1.5 py-1.5">
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {(() => {
                        const otDateObj = otDate ? new Date(otDate) : new Date();
                        const shiftForDate = getShiftDetailsForDay(shiftData.shifts.day_time_deduction, otDateObj);
                        if (shiftForDate) {
                          return calculateShiftDuration(shiftForDate.start_time, shiftForDate.end_time);
                        }
                        return '--';
                      })()}
                    </span>
                  </td>
                  <td className="px-1.5 py-1.5">
                    <div className="flex items-center gap-1">
                      <Coffee className="h-3 w-3 text-orange-600 dark:text-orange-400" />
                      <span className="text-xs font-medium text-orange-700 dark:text-orange-400">
                        {(() => {
                          const otDateObj = otDate ? new Date(otDate) : new Date();
                          const shiftForDate = getShiftDetailsForDay(shiftData.shifts.day_time_deduction, otDateObj);
                          if (shiftForDate) {
                            return formatBreakHours(shiftForDate.break_hrs);
                          }
                          return '--';
                        })()}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
              </table>
            </div>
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