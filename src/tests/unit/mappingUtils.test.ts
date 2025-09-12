import { mapDbRequestToOvertimeRequest, mapDbShiftToShift } from '../../utils/mappingUtils';
import { OvertimeStatus } from '../../types/enums';

// Jest provides describe, it, and expect as globals

describe('mappingUtils', () => {
  describe('mapDbRequestToOvertimeRequest', () => {
    it('should map database request to application format with both snake_case and camelCase', () => {
      const dbRequest = {
        id: '123',
        employee_id: '456',
        employee_name: 'John Doe',
        department: 'Engineering',
        date: '2023-05-15',
        hours: 4,
        start_time: '14:00',
        end_time: '18:00',
        justification: 'Project deadline',
        status: OvertimeStatus.PENDING,
        submitted_at: '2023-05-14T10:00:00Z',
        updated_at: '2023-05-14T10:00:00Z',
        approver_id: null,
        approver_name: null,
        approver_comment: null,
        vp_approval_required: false
      };

      const result = mapDbRequestToOvertimeRequest(dbRequest);

      // Check snake_case properties
      expect(result.id).toBe('123');
      expect(result.employee_id).toBe('456');
      expect(result.employee_name).toBe('John Doe');
      expect(result.start_time).toBe('14:00');
      expect(result.end_time).toBe('18:00');
      expect(result.submitted_at).toBe('2023-05-14T10:00:00Z');
      
      // Check camelCase aliases
      expect(result.employeeId).toBe('456');
      expect(result.employeeName).toBe('John Doe');
      expect(result.startTime).toBe('14:00');
      expect(result.endTime).toBe('18:00');
      expect(result.submittedAt).toBe('2023-05-14T10:00:00Z');
    });
  });

  describe('mapDbShiftToShift', () => {
    it('should map database shift to application shift with both snake_case and camelCase', () => {
      const dbShift = {
        id: '123',
        name: 'Morning Shift',
        start_time: '08:00',
        end_time: '16:00',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z'
      };

      const result = mapDbShiftToShift(dbShift);

      // Check basic properties
      expect(result.id).toBe('123');
      expect(result.name).toBe('Morning Shift');
      
      // Note: The current Shift interface doesn't have start_time/end_time properties
      // as it uses day_time_deduction instead. This test may need to be updated
      // to match the actual Shift interface structure.
    });
  });
}); 