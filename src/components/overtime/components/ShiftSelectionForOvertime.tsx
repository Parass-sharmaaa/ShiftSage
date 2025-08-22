import React, { useState, useEffect, useMemo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Calendar, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/auth';
import { fetchActiveShiftsForCompany } from '@/services/employeeShiftService';
import { getShiftDayNumber } from '@/utils/shiftFormUtils';
import { Shift } from '@/types/shifts';

interface ShiftSelectionForOvertimeProps {
  employeeId: string;
  otDate: string;
  onShiftSelect: (shift: Shift | null) => void;
  selectedShift: Shift | null;
  className?: string;
}

export const ShiftSelectionForOvertime: React.FC<ShiftSelectionForOvertimeProps> = ({
  otDate,
  onShiftSelect,
  selectedShift,
  className = ''
}) => {
  const { user } = useAuth();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedShiftId, setSelectedShiftId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shiftValidationError, setShiftValidationError] = useState<string | null>(null);

  // Fetch all active shifts for the company
  useEffect(() => {
    const fetchShifts = async () => {
      if (!user?.companyId) return;

      try {
        setIsLoading(true);
        setError(null);
        
        const shiftsData = await fetchActiveShiftsForCompany(user.companyId);
        // Transform the data to match our Shift interface
        const transformedShifts: Shift[] = shiftsData.map((shift: Record<string, unknown>) => ({
          id: shift.id,
          name: shift.name,
          code: shift.code,
          day_time_deduction: shift.day_time_deduction || [],
          is_active: shift.is_active ?? true,
          is_del: shift.is_del ?? false,
          in_working_hours: shift.in_working_hours ?? false
        }));
        setShifts(transformedShifts);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load shifts';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchShifts();
  }, [user?.companyId]);

  // Group shifts by category (name)
  const shiftsByCategory = useMemo(() => {
    const grouped: { [key: string]: Shift[] } = {};
    shifts.forEach(shift => {
      if (!grouped[shift.name]) {
        grouped[shift.name] = [];
      }
      grouped[shift.name].push(shift);
    });
    return grouped;
  }, [shifts]);

  // Handle category selection
  const handleCategoryChange = React.useCallback((categoryName: string) => {
    setSelectedCategory(categoryName);
    setSelectedShiftId('');
    onShiftSelect(null);
    setShiftValidationError(null);
  }, [onShiftSelect]);

  // Handle shift selection
  const handleShiftChange = React.useCallback((shiftId: string) => {
    setSelectedShiftId(shiftId);
    const category = shiftsByCategory[selectedCategory];
    const shift = category?.find(s => s.id === shiftId);
    
    if (shift) {
      // Validate if the shift supports the OT date
      const otDateObj = new Date(otDate);
      const dayNumber = getShiftDayNumber(otDateObj);
      
      // Check if the shift supports this day
      const supportsDay = shift.day_time_deduction.some((dayGroup: Record<string, unknown>) => {
        if (Array.isArray(dayGroup.day)) {
          return dayGroup.day.includes(dayNumber);
        }
        return dayGroup.day === dayNumber;
      });
      
      if (!supportsDay) {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const jsDay = dayNumber === 1 ? 0 : dayNumber - 1; // Convert back to JS format for array index
        const dayName = dayNames[jsDay];
        setShiftValidationError(`No shift working hours are there on ${dayName}`);
        setSelectedShiftId('');
        onShiftSelect(null);
        return;
      }
      
      // Clear any previous validation errors
      setShiftValidationError(null);
      onShiftSelect(shift);
    }
  }, [shiftsByCategory, selectedCategory, otDate, onShiftSelect]);

  // Get selected shift details
  const selectedShiftDetails = useMemo(() => {
    return selectedShift || (selectedShiftId ? 
      shiftsByCategory[selectedCategory]?.find(s => s.id === selectedShiftId) : null
    );
  }, [selectedShift, selectedShiftId, shiftsByCategory, selectedCategory]);

  if (isLoading) {
    return (
      <div className={`${className} space-y-4`}>
        <div className="animate-pulse">
          <div className="h-3 w-32 bg-muted rounded mb-2"></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-8 bg-muted rounded"></div>
            <div className="h-8 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${className} text-center py-4`}>
        <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className={`${className} space-y-4`}>
      {/* Header */}
      <div className="flex items-center space-x-2">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium text-muted-foreground">Select Shift for Overtime</span>
      </div>

      {/* Shift Selection Fields */}
      <div className="grid grid-cols-2 gap-3">
        {/* Category Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Shift Category</label>
          <Select value={selectedCategory} onValueChange={handleCategoryChange}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="Select a shift category" />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(shiftsByCategory).map((categoryName, index) => (
                <SelectItem key={`overtime-category-${categoryName}-${index}`} value={categoryName}>
                  {categoryName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Shift Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Shift Name</label>
          <Select value={selectedShiftId} onValueChange={handleShiftChange} disabled={!selectedCategory}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="Select a shift" />
            </SelectTrigger>
            <SelectContent>
                             {shiftsByCategory[selectedCategory]?.map((shift, index) => (
                 <SelectItem key={`overtime-shift-${shift.id}-${index}`} value={shift.id}>
                   {shift.code || shift.name}
                 </SelectItem>
               ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Validation Error */}
      {shiftValidationError && (
        <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-3.5 w-3.5 text-red-600 flex-shrink-0" />
            <span className="text-xs text-red-700">{shiftValidationError}</span>
          </div>
        </div>
      )}

      {/* Selected Shift Details */}
      {selectedShiftDetails && (
        <Card className="border-gray-200 bg-gray-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Selected Shift Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Valid From Date - Show OT date */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">OT Date</span>
              </div>
              <span className="text-sm font-semibold">{new Date(otDate).toLocaleDateString()}</span>
            </div>

            {/* Day Time Deduction Details */}
            {selectedShiftDetails.day_time_deduction && selectedShiftDetails.day_time_deduction.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">Schedule Details</span>
                </div>
                <div className="space-y-1.5">
                  {formatDayGroupsForDisplay(selectedShiftDetails.day_time_deduction).map((schedule, index) => (
                    <div key={index} className="p-2 bg-white border border-gray-200 rounded text-xs">
                      {schedule}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Schedule Details</span>
                <span className="text-xs text-muted-foreground italic ml-2">No schedule configured</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
