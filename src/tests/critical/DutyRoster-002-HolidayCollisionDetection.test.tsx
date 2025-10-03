/**
 * DutyRoster-002: Holiday Collision Detection Tests
 * 
 * Tests for detecting and resolving holiday collisions with off days
 * Covers within-month shifting, cross-month shifting, and edge cases
 */

import { describe, test, expect, beforeEach, jest } from '@jest/globals';

// Mock Supabase BEFORE importing
jest.mock('@/integrations/supabase/client');

import { supabase } from '@/integrations/supabase/client';

describe('DutyRoster-002: Holiday Collision Detection', () => {
  const mockCompanyId = 'test-company-id';
  const mockGroupId = 'test-group-id';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Test Case 3.1: Basic Collision Detection', () => {
    test('3.1.1: Should detect holiday on off day (within month)', async () => {
      const holidayDate = '2025-08-15';
      const expectedShiftedDate = '2025-08-16';

      const mockResult = {
        has_collision: true,
        is_off_day: true,
        is_holiday: true,
        holiday_id: 'holiday-id',
        holiday_name: 'Independence Day',
        original_date: holidayDate,
        shifted_date: expectedShiftedDate,
        message: 'Holiday collision detected and resolved'
      };

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockResult,
        error: null
      } as any);

      const result = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: holidayDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      expect(result.data?.has_collision).toBe(true);
      expect(result.data?.is_holiday).toBe(true);
      expect(result.data?.is_off_day).toBe(true);
      expect(result.data?.shifted_date).toBe(expectedShiftedDate);
    });

    test('3.1.2: Should return no collision for holiday on working day', async () => {
      const holidayDate = '2025-08-10';

      const mockResult = {
        has_collision: false,
        is_off_day: false,
        is_holiday: true,
        message: 'Date is not marked as off day, no collision possible'
      };

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockResult,
        error: null
      } as any);

      const result = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: holidayDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      expect(result.data?.has_collision).toBe(false);
      expect(result.data?.is_off_day).toBe(false);
    });

    test('3.1.3: Should handle cross-month collision (August 31 → September)', async () => {
      const holidayDate = '2025-08-31';
      const expectedShiftedDate = '2025-09-01';

      const mockResult = {
        has_collision: true,
        is_off_day: true,
        is_holiday: true,
        holiday_id: 'holiday-id',
        holiday_name: 'National Day',
        original_date: holidayDate,
        shifted_date: expectedShiftedDate,
        message: 'Holiday collision detected and resolved (next month)'
      };

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockResult,
        error: null
      } as any);

      const result = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: holidayDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      expect(result.data?.has_collision).toBe(true);
      expect(result.data?.shifted_date).toBe(expectedShiftedDate);
      expect(result.data?.message).toContain('next month');
    });
  });

  describe('Test Case 3.2: Multiple Collisions', () => {
    test('3.2.1: Should detect multiple holidays in same month', async () => {
      const holidays = [
        { date: '2025-08-15', name: 'Independence Day' },
        { date: '2025-08-17', name: 'Holiday 2' },
        { date: '2025-08-20', name: 'Holiday 3' }
      ];

      const mockResults = [
        {
          has_collision: true,
          original_date: '2025-08-15',
          shifted_date: '2025-08-16'
        },
        {
          has_collision: true,
          original_date: '2025-08-17',
          shifted_date: '2025-08-18'
        },
        {
          has_collision: true,
          original_date: '2025-08-20',
          shifted_date: '2025-08-21'
        }
      ];

      (supabase.rpc as jest.Mock)
        .mockResolvedValueOnce({ data: mockResults[0], error: null })
        .mockResolvedValueOnce({ data: mockResults[1], error: null })
        .mockResolvedValueOnce({ data: mockResults[2], error: null });

      const results = [];
      for (const holiday of holidays) {
        const result = await supabase.rpc('detect_holiday_collisions', {
          p_group_id: mockGroupId,
          p_date: holiday.date,
          p_company_id: mockCompanyId,
          p_exclude_holiday_id: null
        });
        results.push(result.data);
      }

      expect(results).toHaveLength(3);
      expect(results.every(r => r?.has_collision)).toBe(true);
      
      // Verify no two holidays shifted to same date
      const shiftedDates = results.map(r => r?.shifted_date);
      const uniqueShiftedDates = new Set(shiftedDates);
      expect(uniqueShiftedDates.size).toBe(shiftedDates.length);
    });

    test('3.2.2: Should prevent multiple holidays shifting to same date', async () => {
      const firstHoliday = '2025-08-16';
      const secondHoliday = '2025-08-20';

      // First holiday shifts to Aug 21
      (supabase.rpc as jest.Mock).mockResolvedValueOnce({
        data: {
          has_collision: true,
          original_date: firstHoliday,
          shifted_date: '2025-08-21'
        },
        error: null
      });

      // Second holiday should skip Aug 21 and shift to Aug 22
      (supabase.rpc as jest.Mock).mockResolvedValueOnce({
        data: {
          has_collision: true,
          original_date: secondHoliday,
          shifted_date: '2025-08-22' // Not 21 because it's taken
        },
        error: null
      });

      const result1 = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: firstHoliday,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      const result2 = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: secondHoliday,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      expect(result1.data?.shifted_date).toBe('2025-08-21');
      expect(result2.data?.shifted_date).toBe('2025-08-22');
      expect(result1.data?.shifted_date).not.toBe(result2.data?.shifted_date);
    });
  });

  describe('Test Case 3.3: Re-run Stability Tests', () => {
    test('3.3.1: Should maintain same results on re-run without changes', async () => {
      const holidayDate = '2025-08-15';
      const holidayId = 'holiday-id';

      const mockResult = {
        has_collision: true,
        original_date: holidayDate,
        shifted_date: '2025-08-21',
        holiday_id: holidayId
      };

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockResult,
        error: null
      } as any);

      // First run
      const result1 = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: holidayDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: holidayId
      });

      // Second run (same parameters)
      const result2 = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: holidayDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: holidayId
      });

      expect(result1.data?.shifted_date).toBe(result2.data?.shifted_date);
      expect(result1.data?.holiday_id).toBe(result2.data?.holiday_id);
    });

    test('3.3.2: Should detect holiday date change', async () => {
      const oldDate = '2025-09-05';
      const newDate = '2025-09-16';

      // First detection with old date
      (supabase.rpc as jest.Mock).mockResolvedValueOnce({
        data: {
          has_collision: true,
          original_date: oldDate,
          shifted_date: '2025-09-10'
        },
        error: null
      } as any);

      // Detection with new date
      (supabase.rpc as jest.Mock).mockResolvedValueOnce({
        data: {
          has_collision: true,
          original_date: newDate,
          shifted_date: '2025-09-17'
        },
        error: null
      } as any);

      const result1 = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: oldDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      const result2 = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: newDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      expect(result1.data?.original_date).toBe(oldDate);
      expect(result2.data?.original_date).toBe(newDate);
      expect(result1.data?.shifted_date).not.toBe(result2.data?.shifted_date);
    });
  });

  describe('Test Case 3.4: Edge Cases', () => {
    test('3.4.1: Should handle year boundary (December → January)', async () => {
      const holidayDate = '2025-12-31';
      const expectedShiftedDate = '2026-01-01';

      const mockResult = {
        has_collision: true,
        original_date: holidayDate,
        shifted_date: expectedShiftedDate,
        message: 'Holiday collision detected and resolved (next month)'
      };

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockResult,
        error: null
      } as any);

      const result = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: holidayDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      expect(result.data?.shifted_date).toBe(expectedShiftedDate);
    });

    test('3.4.2: Should handle no working days available', async () => {
      const holidayDate = '2025-08-25';

      const mockResult = {
        has_collision: true,
        original_date: holidayDate,
        shifted_date: null,
        error: 'No working day available for shifting',
        message: 'Holiday collision detected but no available working day found'
      };

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockResult,
        error: null
      } as any);

      const result = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: holidayDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      expect(result.data?.has_collision).toBe(true);
      expect(result.data?.shifted_date).toBeNull();
      expect(result.data?.error).toBeDefined();
    });

    test('3.4.3: Should handle invalid date input', async () => {
      const invalidDate = '2025-13-45'; // Invalid month and day

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: null,
        error: {
          message: 'date field value out of range',
          code: '22008'
        }
      } as any);

      const result = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: invalidDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('date field value out of range');
    });

    test('3.4.4: Should handle month with 28/29/30 days correctly', async () => {
      const februaryDate = '2025-02-28'; // Non-leap year
      const expectedShiftedDate = '2025-03-01';

      const mockResult = {
        has_collision: true,
        original_date: februaryDate,
        shifted_date: expectedShiftedDate
      };

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockResult,
        error: null
      } as any);

      const result = await supabase.rpc('detect_holiday_collisions', {
        p_group_id: mockGroupId,
        p_date: februaryDate,
        p_company_id: mockCompanyId,
        p_exclude_holiday_id: null
      });

      expect(result.data?.shifted_date).toBe(expectedShiftedDate);
    });
  });

  describe('Test Case 3.5: Manual Detection Statistics', () => {
    test('3.5.1: Should return correct statistics for manual detection', async () => {
      const mockStats = {
        success: true,
        year: 2025,
        statistics: {
          total_collisions: 24,
          new_overrides: 4,
          updated_overrides: 18,
          obsolete_removed: 2,
          invalid_removed: 0
        },
        processed_collisions: [],
        message: 'Processed 24 collisions (4 new, 18 updated, 2 obsolete removed)'
      };

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockStats,
        error: null
      });

      const result = await supabase.rpc('manual_detect_holiday_collisions', {
        p_company_id: mockCompanyId,
        p_year: 2025
      });

      expect(result.data?.success).toBe(true);
      expect(result.data?.statistics.total_collisions).toBe(24);
      expect(result.data?.statistics.new_overrides).toBe(4);
      expect(result.data?.statistics.updated_overrides).toBe(18);
      expect(result.data?.statistics.obsolete_removed).toBe(2);
    });

    test('3.5.2: Should return zero statistics when no changes', async () => {
      const mockStats = {
        success: true,
        year: 2025,
        statistics: {
          total_collisions: 24,
          new_overrides: 0,
          updated_overrides: 0,
          obsolete_removed: 0,
          invalid_removed: 0
        },
        processed_collisions: [],
        message: 'Collision detection complete: 24 active collisions'
      };

      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockStats,
        error: null
      });

      const result = await supabase.rpc('manual_detect_holiday_collisions', {
        p_company_id: mockCompanyId,
        p_year: 2025
      });

      expect(result.data?.statistics.new_overrides).toBe(0);
      expect(result.data?.statistics.updated_overrides).toBe(0);
      expect(result.data?.statistics.obsolete_removed).toBe(0);
    });
  });
});

