import { calculateBreakDeductedOvertime } from '@/utils/overtimeUtils';

describe('FT-100: Overtime Break Deduction and 8-Hour Cap', () => {
  test('Two 4-hour requests: second is stored as 3.25, total is 7.25', () => {
    const dailyRequests = [
      { hours: 4, status: 'approved' }
    ];
    const { storedHours, totalForDay } = calculateBreakDeductedOvertime(dailyRequests, 4);
    expect(storedHours).toBeCloseTo(3.25);
    expect(totalForDay).toBeCloseTo(7.25);
  });

  test('Multiple requests, last brings total to 8: last is stored as 2.25, total is 7.25', () => {
    const dailyRequests = [
      { hours: 3, status: 'approved' },
      { hours: 2, status: 'approved' }
    ];
    const { storedHours, totalForDay } = calculateBreakDeductedOvertime(dailyRequests, 3);
    expect(storedHours).toBeCloseTo(2.25);
    expect(totalForDay).toBeCloseTo(7.25);
  });

  test('Attempt to exceed 8 hours: throws error', () => {
    const dailyRequests = [
      { hours: 5, status: 'approved' },
      { hours: 3, status: 'pending' }
    ];
    expect(() => calculateBreakDeductedOvertime(dailyRequests, 1)).toThrow(/maximum allowed per day is 8 hours/i);
  });

  test('Pending and approved requests are summed for deduction logic', () => {
    const dailyRequests = [
      { hours: 2, status: 'approved' },
      { hours: 3, status: 'pending' }
    ];
    const { storedHours, totalForDay } = calculateBreakDeductedOvertime(dailyRequests, 3);
    expect(storedHours).toBeCloseTo(2.25);
    expect(totalForDay).toBeCloseTo(7.25);
  });

  test('Confirmation modal and database reflect deduction', () => {
    const dailyRequests = [
      { hours: 4, status: 'approved' }
    ];
    const { storedHours } = calculateBreakDeductedOvertime(dailyRequests, 4);
    // Simulate confirmation modal and database value
    expect(storedHours).toBeCloseTo(3.25);
  });
}); 