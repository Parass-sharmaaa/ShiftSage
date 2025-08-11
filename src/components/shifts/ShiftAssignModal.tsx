import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Users, Clock, Calendar, Coffee } from 'lucide-react';
import { useAuth } from '@/contexts/auth';
import { ShiftService } from '@/services/shiftService';
import { ShiftAssignModalProps, Shift, ShiftCategory } from '@/types/shifts';
import { groupShiftsByCategory, formatTime, formatDate, formatBreakHours } from '@/utils/shiftUtils';
import { formatDayGroupsForDisplay } from '@/utils/shiftFormUtils';
import { SHIFT_LABELS } from '@/constants/ui';
import logger from '@/lib/logger';

/**
 * Shift selection form with category and shift dropdowns
 */
const ShiftSelectionForm = React.memo<{
  onShiftSelect: (shift: Shift | null) => void;
  selectedShift: Shift | null;
}>(({ onShiftSelect, selectedShift }) => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<ShiftCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedShiftId, setSelectedShiftId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch shifts for the company
  useEffect(() => {
    const fetchShifts = async () => {
      if (!user?.companyId) return;

      try {
        setIsLoading(true);
        setError(null);
        
        const shifts = await ShiftService.fetchShifts(user.companyId);
        const groupedShifts = groupShiftsByCategory(shifts);
        setCategories(groupedShifts);
        
        logger.info('Shifts loaded for selection form', { 
          companyId: user.companyId,
          categories: groupedShifts.length,
          totalShifts: shifts.length
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load shifts';
        setError(errorMessage);
        logger.error('Error fetching shifts for selection form:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchShifts();
  }, [user?.companyId]);

  // Handle category selection
  const handleCategoryChange = React.useCallback((categoryName: string) => {
    setSelectedCategory(categoryName);
    setSelectedShiftId('');
    onShiftSelect(null);
  }, [onShiftSelect]);

  // Handle shift selection
  const handleShiftChange = React.useCallback((shiftId: string) => {
    setSelectedShiftId(shiftId);
    const category = categories.find(c => c.name === selectedCategory);
    const shift = category?.shifts.find(s => s.id === shiftId);
    if (shift) {
      onShiftSelect(shift);
    }
  }, [categories, selectedCategory, onShiftSelect]);

  // Get selected shift details
  const selectedShiftDetails = useMemo(() => {
    return selectedShift || (selectedShiftId ? 
      categories
        .find(c => c.name === selectedCategory)
        ?.shifts.find(s => s.id === selectedShiftId) : null
    );
  }, [selectedShift, selectedShiftId, categories, selectedCategory]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-10 bg-muted rounded mb-4"></div>
          <div className="h-10 bg-muted rounded mb-4"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Error loading shifts</h3>
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category and Shift Selection */}
      <div className="grid grid-cols-2 gap-4">
        {/* Category Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">{SHIFT_LABELS.SHIFT_CATEGORY_LABEL}</label>
          <Select value={selectedCategory} onValueChange={handleCategoryChange}>
            <SelectTrigger>
              <SelectValue placeholder={SHIFT_LABELS.SHIFT_CATEGORY_PLACEHOLDER} />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.name} value={category.name}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Shift Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">{SHIFT_LABELS.SHIFT_NAME_LABEL}</label>
          <Select value={selectedShiftId} onValueChange={handleShiftChange} disabled={!selectedCategory}>
            <SelectTrigger>
              <SelectValue placeholder={SHIFT_LABELS.SHIFT_NAME_PLACEHOLDER} />
            </SelectTrigger>
            <SelectContent>
              {categories
                .find(c => c.name === selectedCategory)
                ?.shifts.map((shift) => (
                  <SelectItem key={shift.id} value={shift.id}>
                    {shift.code}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Shift Details */}
      {selectedShiftDetails && (
        <Card className="border-gray-200 bg-gray-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>{SHIFT_LABELS.SHIFT_DETAILS_HEADER}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Valid From Date */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{SHIFT_LABELS.SHIFT_DETAILS.VALID_FROM}</span>
              </div>
              <p className="text-lg font-semibold">{formatDate(selectedShiftDetails.valid_from)}</p>
            </div>

            {/* Day Time Deduction Details */}
            {selectedShiftDetails.day_time_deduction && selectedShiftDetails.day_time_deduction.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Schedule Details</span>
                </div>
                <div className="space-y-2">
                  {formatDayGroupsForDisplay(selectedShiftDetails.day_time_deduction).map((schedule, index) => (
                    <div key={index} className="p-3 bg-white border border-gray-200 rounded-md">
                      <p className="text-sm font-medium text-gray-800">{schedule}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Schedule Details</span>
                </div>
                <p className="text-sm text-muted-foreground italic">No schedule configured for this shift</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
});

/**
 * Modal for assigning shifts to selected employees
 */
export const ShiftAssignModal = React.memo<ShiftAssignModalProps>(({
  isOpen,
  onClose,
  onUpdate,
  selectedEmployeeCount,
  isUpdating,
  selectedShift,
  onShiftSelect
}) => {
  const handleUpdate = React.useCallback(async () => {
    if (!selectedShift) {
      return;
    }
    await onUpdate(selectedShift.id);
  }, [selectedShift, onUpdate]);



  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>{SHIFT_LABELS.SHIFT_ASSIGNMENT_MODAL_TITLE}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Selected Employees Summary */}
          <div className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">
              {selectedEmployeeCount} employee{selectedEmployeeCount !== 1 ? 's' : ''} selected
            </span>
          </div>

          {/* Shift Selection Form */}
          <ShiftSelectionForm
            onShiftSelect={onShiftSelect}
            selectedShift={selectedShift}
          />

          {/* Warning Message */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <div className="text-amber-600 mt-0.5">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-sm text-amber-800">
                <p className="font-medium">{SHIFT_LABELS.IMPORTANT_WARNING_TITLE}</p>
                <p className="mt-1">{SHIFT_LABELS.IMPORTANT_WARNING_MESSAGE}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isUpdating}
            >
              {SHIFT_LABELS.CANCEL_BUTTON}
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={!selectedShift || isUpdating}
              className="min-w-[120px]"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {SHIFT_LABELS.UPDATING_TEXT}
                </>
              ) : (
                SHIFT_LABELS.UPDATE_SHIFTS_BUTTON
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
});

ShiftAssignModal.displayName = 'ShiftAssignModal'; 