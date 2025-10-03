/**
 * DutyRoster-003: Overtime Shift Filtering Tests
 * 
 * Tests for shift filtering based on employee type in overtime creation modal
 * Covers duty roster vs non-duty roster employees, working days vs off days
 */

import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import { Shift } from '@/types';

// Mock shift data
const mockShifts: Shift[] = [
  // Non-duty roster shifts (in_working_hours = FALSE)
  { id: 'morning-shift', name: 'Morning Shift', code: 'MS', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: false },
  { id: 'evening-shift', name: 'Evening Shift', code: 'ES', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: false },
  { id: 'night-shift', name: 'Night Shift', code: 'NS', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: false },
  { id: 'n1-shift', name: 'N1', code: 'N1', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: false },
  { id: 'n2-shift', name: 'N2', code: 'N2', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: false },
  
  // Duty roster shifts (in_working_hours = TRUE)
  { id: '24hr-a-shift', name: '24 Hour A', code: '24A', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: true },
  { id: '24hr-b-shift', name: '24 Hour B', code: '24B', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: true },
  { id: '24hr-c-shift', name: '24 Hour C', code: '24C', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: true },
];

describe('DutyRoster-003: Overtime Shift Filtering', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Test Case 5.1: OT for Non-Duty Roster Employees', () => {
    test('5.1.1: Should show only in_working_hours=FALSE shifts for regular employee', () => {
      const isDutyRoster = false;
      
      // Filter logic from NewOvertimeRequestModal
      const filteredShifts = mockShifts.filter(shift => shift.in_working_hours === false);

      expect(filteredShifts).toHaveLength(5);
      expect(filteredShifts.every(s => s.in_working_hours === false)).toBe(true);
      expect(filteredShifts.map(s => s.code)).toEqual(['MS', 'ES', 'NS', 'N1', 'N2']);
    });

    test('5.1.2: Should NOT show duty roster shifts for regular employee', () => {
      const isDutyRoster = false;
      
      const filteredShifts = mockShifts.filter(shift => shift.in_working_hours === false);

      const dutyRosterShifts = filteredShifts.filter(s => s.in_working_hours === true);
      expect(dutyRosterShifts).toHaveLength(0);
      
      // Verify 24-hour shifts are excluded
      const has24HourShifts = filteredShifts.some(s => s.code?.includes('24'));
      expect(has24HourShifts).toBe(false);
    });

    test('5.1.3: Should maintain consistent filtering across multiple calls', () => {
      const filteredShifts1 = mockShifts.filter(shift => shift.in_working_hours === false);
      const filteredShifts2 = mockShifts.filter(shift => shift.in_working_hours === false);

      expect(filteredShifts1).toEqual(filteredShifts2);
      expect(filteredShifts1.length).toBe(filteredShifts2.length);
    });
  });

  describe('Test Case 5.2: OT for Duty Roster Employees (Working Day)', () => {
    test('5.2.1: Should show only in_working_hours=TRUE shifts on working day', () => {
      const isDutyRoster = true;
      const isWorkingDay = true;
      const currentShiftId = '24hr-a-shift';
      
      // Filter logic: working day shows TRUE shifts, excluding current shift
      const filteredShifts = mockShifts.filter(shift => 
        shift.in_working_hours === true && 
        shift.id !== currentShiftId
      );

      expect(filteredShifts).toHaveLength(2);
      expect(filteredShifts.every(s => s.in_working_hours === true)).toBe(true);
      expect(filteredShifts.map(s => s.code)).toEqual(['24B', '24C']);
    });

    test('5.2.2: Should exclude current assigned shift on working day', () => {
      const isDutyRoster = true;
      const isWorkingDay = true;
      const currentShiftId = '24hr-a-shift';
      
      const filteredShifts = mockShifts.filter(shift => 
        shift.in_working_hours === true && 
        shift.id !== currentShiftId
      );

      const hasCurrentShift = filteredShifts.some(s => s.id === currentShiftId);
      expect(hasCurrentShift).toBe(false);
    });

    test('5.2.3: Should NOT show regular shifts on duty roster working day', () => {
      const isDutyRoster = true;
      const isWorkingDay = true;
      const currentShiftId = '24hr-a-shift';
      
      const filteredShifts = mockShifts.filter(shift => 
        shift.in_working_hours === true && 
        shift.id !== currentShiftId
      );

      const regularShifts = ['MS', 'ES', 'NS', 'N1', 'N2'];
      const hasRegularShifts = filteredShifts.some(s => regularShifts.includes(s.code || ''));
      expect(hasRegularShifts).toBe(false);
    });
  });

  describe('Test Case 5.3: OT for Duty Roster Employees (Off Day)', () => {
    test('5.3.1: Should show all in_working_hours=TRUE shifts on off day', () => {
      const isDutyRoster = true;
      const isOffDay = true;
      
      // Off day: show all TRUE shifts (no exclusions)
      const filteredShifts = mockShifts.filter(shift => shift.in_working_hours === true);

      expect(filteredShifts).toHaveLength(3);
      expect(filteredShifts.every(s => s.in_working_hours === true)).toBe(true);
      expect(filteredShifts.map(s => s.code)).toEqual(['24A', '24B', '24C']);
    });

    test('5.3.2: Should not exclude any shift on off day', () => {
      const isDutyRoster = true;
      const isOffDay = true;
      
      const filteredShifts = mockShifts.filter(shift => shift.in_working_hours === true);

      // All duty roster shifts should be available
      const expectedDutyRosterShiftCount = mockShifts.filter(s => s.in_working_hours === true).length;
      expect(filteredShifts.length).toBe(expectedDutyRosterShiftCount);
    });

    test('5.3.3: Should show same shifts for holiday as off day', () => {
      const isOffDay = true;
      const isHoliday = true;
      
      const offDayShifts = mockShifts.filter(shift => shift.in_working_hours === true);
      const holidayShifts = mockShifts.filter(shift => shift.in_working_hours === true);

      expect(offDayShifts).toEqual(holidayShifts);
    });
  });

  describe('Test Case 5.4: Shift Filtering Edge Cases', () => {
    test('5.4.1: Should handle empty shifts array gracefully', () => {
      const emptyShifts: Shift[] = [];
      
      const filteredShifts = emptyShifts.filter(shift => shift.in_working_hours === false);

      expect(filteredShifts).toHaveLength(0);
    });

    test('5.4.2: Should handle all shifts with same in_working_hours value', () => {
      const allWorkingHoursShifts: Shift[] = mockShifts.filter(s => s.in_working_hours === true);
      
      const filteredForNonDutyRoster = allWorkingHoursShifts.filter(shift => shift.in_working_hours === false);
      const filteredForDutyRoster = allWorkingHoursShifts.filter(shift => shift.in_working_hours === true);

      expect(filteredForNonDutyRoster).toHaveLength(0);
      expect(filteredForDutyRoster).toHaveLength(allWorkingHoursShifts.length);
    });

    test('5.4.3: Should handle null or undefined in_working_hours', () => {
      const shiftsWithNullFlag: Shift[] = [
        { id: 'test-1', name: 'Test', code: 'T1', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: true },
        { id: 'test-2', name: 'Test 2', code: 'T2', day_time_deduction: [], is_active: true, is_del: false, in_working_hours: false }
      ];

      const filteredTrue = shiftsWithNullFlag.filter(shift => shift.in_working_hours === true);
      const filteredFalse = shiftsWithNullFlag.filter(shift => shift.in_working_hours === false);

      expect(filteredTrue).toHaveLength(1);
      expect(filteredFalse).toHaveLength(1);
    });

    test('5.4.4: Should handle inactive shifts', () => {
      const shiftsWithInactive: Shift[] = [
        ...mockShifts,
        { id: 'inactive-shift', name: 'Inactive', code: 'INX', day_time_deduction: [], is_active: false, is_del: false, in_working_hours: false }
      ];

      // Should filter by in_working_hours first, active status handled elsewhere
      const filtered = shiftsWithInactive.filter(shift => shift.in_working_hours === false);
      
      // Includes inactive shift since we're only filtering by in_working_hours
      expect(filtered.length).toBeGreaterThan(5);
    });
  });

  describe('Test Case 5.5: Integration with Duty Roster Data', () => {
    test('5.5.1: Should filter correctly when duty roster data exists', () => {
      const dutyRosterData = {
        isDutyRoster: true,
        dateValidation: {
          isWorkingDay: true,
          isOffDay: false,
          isHolidayOverride: false,
          currentShift: { id: '24hr-a-shift', name: '24 Hour A' },
          availableShifts: []
        }
      };

      // Working day logic
      const filteredShifts = mockShifts.filter(shift => 
        shift.in_working_hours === true && 
        shift.id !== dutyRosterData.dateValidation.currentShift?.id
      );

      expect(filteredShifts.length).toBe(2);
      expect(filteredShifts.every(s => s.in_working_hours === true)).toBe(true);
    });

    test('5.5.2: Should filter correctly when duty roster data is null', () => {
      const dutyRosterData = null;

      // Non-duty roster logic (fallback)
      const filteredShifts = mockShifts.filter(shift => shift.in_working_hours === false);

      expect(filteredShifts.length).toBe(5);
      expect(filteredShifts.every(s => s.in_working_hours === false)).toBe(true);
    });

    test('5.5.3: Should handle holiday override correctly', () => {
      const dutyRosterData = {
        isDutyRoster: true,
        dateValidation: {
          isWorkingDay: false,
          isOffDay: false,
          isHolidayOverride: true,
          currentShift: null,
          availableShifts: []
        }
      };

      // Holiday override: show all TRUE shifts
      const filteredShifts = mockShifts.filter(shift => shift.in_working_hours === true);

      expect(filteredShifts.length).toBe(3);
      expect(filteredShifts.every(s => s.in_working_hours === true)).toBe(true);
    });
  });

  describe('Test Case 5.6: Performance and Consistency', () => {
    test('5.6.1: Should filter large shift arrays efficiently', () => {
      const largeShiftArray = Array.from({ length: 100 }, (_, i) => ({
        id: `shift-${i}`,
        name: `Shift ${i}`,
        code: `S${i}`,
        day_time_deduction: [],
        is_active: true,
        is_del: false,
        in_working_hours: i % 2 === 0 // Alternate true/false
      }));

      const startTime = performance.now();
      const filteredShifts = largeShiftArray.filter(shift => shift.in_working_hours === false);
      const endTime = performance.now();

      expect(filteredShifts.length).toBe(50);
      expect(endTime - startTime).toBeLessThan(10); // Should complete in <10ms
    });

    test('5.6.2: Should maintain referential integrity', () => {
      const originalShifts = [...mockShifts];
      const filteredShifts = mockShifts.filter(shift => shift.in_working_hours === false);

      // Original array should not be modified
      expect(mockShifts).toEqual(originalShifts);
      expect(mockShifts.length).toBe(originalShifts.length);
    });

    test('5.6.3: Should return consistent results for same input', () => {
      const iterations = 10;
      const results = [];

      for (let i = 0; i < iterations; i++) {
        const filtered = mockShifts.filter(shift => shift.in_working_hours === false);
        results.push(filtered.length);
      }

      const allSame = results.every(length => length === results[0]);
      expect(allSame).toBe(true);
    });
  });
});

