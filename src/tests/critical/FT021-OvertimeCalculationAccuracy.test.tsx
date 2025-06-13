import { calculateOvertimeHours } from '@/lib/overtimeCalculations';

describe('FT-021: Overtime Calculation Accuracy for Different Time Ranges', () => {
  
  describe('Test Case 1: Whole Hour Calculations', () => {
    test('should calculate 8 hours correctly (09:00-17:00)', () => {
      const startTime = '09:00';
      const endTime = '17:00';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(8);
    });

    test('should calculate 2 hours correctly (10:00-12:00)', () => {
      const startTime = '10:00';
      const endTime = '12:00';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(2);
    });

    test('should calculate 4 hours correctly (14:00-18:00)', () => {
      const startTime = '14:00';
      const endTime = '18:00';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(4);
    });
  });

  describe('Test Case 2: Half Hour Calculations', () => {
    test('should calculate 0.5 hours correctly (09:00-09:30)', () => {
      const startTime = '09:00';
      const endTime = '09:30';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(0.5);
    });

    test('should calculate 2 hours correctly (10:30-12:30)', () => {
      const startTime = '10:30';
      const endTime = '12:30';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(2);
    });

    test('should calculate 2.5 hours correctly (15:15-17:45)', () => {
      const startTime = '15:15';
      const endTime = '17:45';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(2.5);
    });
  });

  describe('Test Case 3: Quarter Hour Calculations', () => {
    test('should calculate 2.5 hours correctly (09:15-11:45)', () => {
      const startTime = '09:15';
      const endTime = '11:45';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(2.5);
    });

    test('should calculate 1.75 hours correctly (10:30-12:15)', () => {
      const startTime = '10:30';
      const endTime = '12:15';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(1.75);
    });

    test('should calculate 1.75 hours correctly (14:45-16:30)', () => {
      const startTime = '14:45';
      const endTime = '16:30';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(1.75);
    });
  });

  describe('Test Case 4: Edge Cases', () => {
    test('should calculate 1 hour correctly (00:00-01:00)', () => {
      const startTime = '00:00';
      const endTime = '01:00';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(1);
    });

    test('should calculate 1 hour correctly (23:00-23:59)', () => {
      const startTime = '23:00';
      const endTime = '23:59';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(1); // 59 minutes = ~1 hour with 1 decimal precision
    });

    test('should calculate 9 hours correctly (08:01-16:59)', () => {
      const startTime = '08:01';
      const endTime = '16:59';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(9); // ~9 hours with 1 decimal precision
    });
  });
});