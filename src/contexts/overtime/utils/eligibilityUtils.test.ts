
import { 
  checkEmployeeOvertimeEligibility, 
  getEmployeeOvertimeCompliance, 
  getEmployeeMonthlyOvertimeHours, 
  EmployeeOvertimeCompliance 
} from './eligibilityUtils';
import { OvertimeRequest, User } from '@/types';

// Mock data for tests
const mockUser: User = {
  id: 'user-1',
  name: 'Test User',
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  role: 'employee',
  department: 'Engineering',
  isActive: true
};

describe('eligibilityUtils', () => {
  describe('checkEmployeeOvertimeEligibility', () => {
    it('should return eligible when under all limits', () => {
      // Arrange
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: '2025-04-01',
          hours: 5,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        }
      ];

      // Act
      const result = checkEmployeeOvertimeEligibility(mockUser, 'user-1', 3, overtimeRequests);

      // Assert
      expect(result.eligible).toBe(true);
      expect(result.reason).toBeUndefined();
    });

    it('should return not eligible when monthly limit exceeded', () => {
      // Arrange
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      
      // Create date string for current month
      const dateStr = `${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`;
      
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: dateStr,
          hours: 38,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        }
      ];

      // Act
      const result = checkEmployeeOvertimeEligibility(mockUser, 'user-1', 5, overtimeRequests);

      // Assert
      expect(result.eligible).toBe(false);
      expect(result.reason).toContain('Monthly limit exceeded');
    });

    it('should return not eligible when weekly limit exceeded', () => {
      // Arrange
      // Create a date string for this week
      const today = new Date();
      const dayOfWeek = today.getDay();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - dayOfWeek);
      
      const dateStr = startOfWeek.toISOString().split('T')[0]; // Format as YYYY-MM-DD
      
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: dateStr,
          hours: 12,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        }
      ];

      // Act
      const result = checkEmployeeOvertimeEligibility(mockUser, 'user-1', 5, overtimeRequests);

      // Assert
      expect(result.eligible).toBe(false);
      expect(result.reason).toContain('Weekly limit exceeded');
    });

    it('should indicate VP approval needed when annual limit exceeded', () => {
      // Arrange
      const currentYear = new Date().getFullYear();
      
      // Create date strings for current year
      const dateStr1 = `${currentYear}-01-15`;
      const dateStr2 = `${currentYear}-02-15`;
      const dateStr3 = `${currentYear}-03-15`;
      
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: dateStr1,
          hours: 40,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-01-01T12:00:00Z'
        },
        { 
          id: 'req2', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: dateStr2,
          hours: 40,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-02-01T12:00:00Z'
        },
        { 
          id: 'req3', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: dateStr3,
          hours: 20,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-03-01T12:00:00Z'
        },
      ];

      // Act
      const result = checkEmployeeOvertimeEligibility(mockUser, 'user-1', 10, overtimeRequests);

      // Assert
      expect(result.eligible).toBe(true);
      expect(result.requiresVPApproval).toBe(true);
      expect(result.reason).toContain('exceeds the annual limit');
    });
  });

  describe('getEmployeeOvertimeCompliance', () => {
    it('should return compliant when under all limits', () => {
      // Arrange
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: '2025-04-01',
          hours: 5,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        }
      ];

      // Act
      const result = getEmployeeOvertimeCompliance(mockUser, 'user-1', overtimeRequests);

      // Assert
      expect(result.withinMonthlyLimit).toBe(true);
      expect(result.withinWeeklyLimit).toBe(true);
      expect(result.eligibleForOvertime).toBe(true);
      expect(result.statusMessage).toBe('Eligible for overtime');
      expect(result.overtimeHours.approved).toBe(5);
      expect(result.overtimeHours.pending).toBe(0);
      expect(result.overtimeHours.total).toBe(5);
    });

    it('should return not compliant when monthly limit reached', () => {
      // Arrange
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      
      // Create date string for current month
      const dateStr = `${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`;
      
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: dateStr,
          hours: 40,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        }
      ];

      // Act
      const result = getEmployeeOvertimeCompliance(mockUser, 'user-1', overtimeRequests);

      // Assert
      expect(result.withinMonthlyLimit).toBe(false);
      expect(result.eligibleForOvertime).toBe(false);
      expect(result.statusMessage).toContain('Monthly limit reached');
    });

    it('should include additional compliance data in response', () => {
      // Arrange
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: '2025-04-01',
          hours: 10,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        }
      ];

      // Act
      const result = getEmployeeOvertimeCompliance(mockUser, 'user-1', overtimeRequests);

      // Assert
      expect(result.monthlyLimit).toBe(40);
      expect(result.weeklyLimit).toBe(15);
      expect(result.currentMonthHours).toBeDefined();
      expect(result.weeklyHours).toBeDefined();
    });
  });

  describe('getEmployeeMonthlyOvertimeHours', () => {
    it('should calculate monthly overtime hours correctly', () => {
      // Arrange
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: '2025-05-01',
          hours: 5,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        },
        { 
          id: 'req2', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: '2025-05-15',
          hours: 8,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        },
        { 
          id: 'req3', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: '2025-06-01',
          hours: 10,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        }
      ];

      // Act
      const mayHours = getEmployeeMonthlyOvertimeHours('user-1', 5, 2025, overtimeRequests);
      const juneHours = getEmployeeMonthlyOvertimeHours('user-1', 6, 2025, overtimeRequests);
      const julyHours = getEmployeeMonthlyOvertimeHours('user-1', 7, 2025, overtimeRequests);

      // Assert
      expect(mayHours).toBe(13); // 5 + 8
      expect(juneHours).toBe(10);
      expect(julyHours).toBe(0);
    });

    it('should exclude non-approved requests', () => {
      // Arrange
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: '2025-05-01',
          hours: 5,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        },
        { 
          id: 'req2', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: '2025-05-15',
          hours: 8,
          status: 'pending',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        }
      ];

      // Act
      const mayHours = getEmployeeMonthlyOvertimeHours('user-1', 5, 2025, overtimeRequests);

      // Assert
      expect(mayHours).toBe(5); // Only the approved request
    });

    it('should exclude requests for other employees', () => {
      // Arrange
      const overtimeRequests: OvertimeRequest[] = [
        { 
          id: 'req1', 
          employeeId: 'user-1', 
          employeeName: 'Test User',
          date: '2025-05-01',
          hours: 5,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        },
        { 
          id: 'req2', 
          employeeId: 'user-2', 
          employeeName: 'Other User',
          date: '2025-05-15',
          hours: 8,
          status: 'approved',
          department: 'Engineering',
          justification: 'Testing',
          submittedAt: '2025-04-01T12:00:00Z'
        }
      ];

      // Act
      const mayHours = getEmployeeMonthlyOvertimeHours('user-1', 5, 2025, overtimeRequests);

      // Assert
      expect(mayHours).toBe(5); // Only user-1's request
    });
  });
});
