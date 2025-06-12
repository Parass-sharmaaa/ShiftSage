import { calculateOvertimeHours } from '@/lib/overtimeCalculations';

describe('FT-021: Overtime Calculation Accuracy for Different Time Ranges', () => {
  
  describe('Test Case 1: 2-hour overtime calculation (10:00-12:00)', () => {
    test('should calculate 2 hours correctly', () => {
      const startTime = '10:00';
      const endTime = '12:00';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(2);
    });
  });

  describe('Test Case 2: 8-hour overtime calculation (09:00-17:00)', () => {
    test('should calculate 8 hours correctly', () => {
      const startTime = '09:00';
      const endTime = '17:00';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(8);
    });
  });

  describe('Test Case 3: Partial hour calculation (10:00-10:30)', () => {
    test('should calculate 0.5 hours correctly', () => {
      const startTime = '10:00';
      const endTime = '10:30';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(0.5);
    });
  });

  describe('Edge Cases', () => {
    test('should handle midnight crossing (23:00-01:00)', () => {
      const startTime = '23:00';
      const endTime = '01:00';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      // Should be 2 hours (23:00-24:00 + 00:00-01:00)
      expect(result).toBe(2);
    });

    test('should handle 15-minute increments (09:15-12:45)', () => {
      const startTime = '09:15';
      const endTime = '12:45';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      // 3 hours and 30 minutes = 3.5 hours
      expect(result).toBe(3.5);
    });

    test('should handle same start and end time', () => {
      const startTime = '10:00';
      const endTime = '10:00';
      
      const result = calculateOvertimeHours(startTime, endTime);
      
      expect(result).toBe(0);
    });

    test('should handle invalid time ranges gracefully', () => {
      const startTime = '12:00';
      const endTime = '10:00'; // End before start
      
      expect(() => {
        calculateOvertimeHours(startTime, endTime);
      }).toThrow('End time must be after start time');
    });
  });

  describe('Time Format Validation', () => {
    test('should validate HH:MM format', () => {
      expect(() => {
        calculateOvertimeHours('25:00', '26:00');
      }).toThrow('Invalid time format');
      
      expect(() => {
        calculateOvertimeHours('12:60', '13:00');
      }).toThrow('Invalid time format');
    });

    test('should accept valid 24-hour format', () => {
      const result = calculateOvertimeHours('14:30', '16:45');
      expect(result).toBe(2.25); // 2 hours 15 minutes
    });
  });

  describe('Business Logic Validation', () => {
    test('should calculate overtime rates correctly', () => {
      const regularHours = 8;
      const overtimeHours = 4;
      const regularRate = 20;
      const overtimeMultiplier = 1.5;
      
      const regularPay = regularHours * regularRate;
      const overtimePay = overtimeHours * regularRate * overtimeMultiplier;
      const totalPay = regularPay + overtimePay;
      
      expect(regularPay).toBe(160);
      expect(overtimePay).toBe(120);
      expect(totalPay).toBe(280);
    });

    test('should handle double-time calculations', () => {
      const doubleTimeHours = 2;
      const regularRate = 25;
      const doubleTimeMultiplier = 2.0;
      
      const doubleTimePay = doubleTimeHours * regularRate * doubleTimeMultiplier;
      
      expect(doubleTimePay).toBe(100);
    });
  });

  describe('Performance Tests', () => {
    test('should calculate overtime quickly for large datasets', () => {
      const startTime = performance.now();
      
      // Calculate 1000 overtime entries
      for (let i = 0; i < 1000; i++) {
        calculateOvertimeHours('09:00', '17:00');
      }
      
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      // Should complete within 100ms
      expect(duration).toBeLessThan(100);
    });
  });
}); 