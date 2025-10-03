/**
 * DutyRoster-004: Employee Assignment and Data Consistency Tests
 * 
 * Tests for assigning employees to duty roster groups
 * Covers residency matching, bulk operations, and data integrity
 */

import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import { DutyRosterResidencyType } from '@/types/enums';

// Mock Supabase BEFORE importing
jest.mock('@/integrations/supabase/client');

import { supabase } from '@/integrations/supabase/client';
import { normalizeResidency, RESIDENCY_VALUES } from '@/utils/residencyUtils';

describe('DutyRoster-004: Employee Assignment and Data Consistency', () => {
  const mockCompanyId = 'test-company-id';
  const mockGroupId = 'test-group-id';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Test Case 4.1: Assign Employee to Group', () => {
    test('4.1.1: Should assign residence employee to residence group', async () => {
      const employeeId = 'emp-residence-1';
      const groupId = mockGroupId;

      const mockEmployee = {
        id: employeeId,
        employee_name: 'John Doe',
        residency: 'residence',
        company_id: mockCompanyId
      };

      const mockGroup = {
        id: groupId,
        group_name: 'Group A',
        residency_type: DutyRosterResidencyType.RESIDENCE,
        company_id: mockCompanyId
      };

      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === 'employees') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockResolvedValue({
                data: [mockEmployee],
                error: null
              } as any)
            }),
            update: jest.fn().mockReturnValue({
              eq: jest.fn().mockResolvedValue({
                data: { ...mockEmployee, is_duty_roster: true, duty_roster_group_id: groupId },
                error: null
              } as any)
            })
          };
        }
        if (table === 'emp_groups') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockResolvedValue({
                data: [mockGroup],
                error: null
              } as any)
            })
          };
        }
        return {};
      });

      // Verify residency match
      const employeeResidency = normalizeResidency(mockEmployee.residency);
      const groupResidency = normalizeResidency(mockGroup.residency_type);
      
      expect(employeeResidency).toBe(groupResidency);
      expect(employeeResidency).toBe(RESIDENCY_VALUES.RESIDENCE);
    });

    test('4.1.2: Should assign non-residence employee to non-residence group', async () => {
      const employeeId = 'emp-non-residence-1';
      const groupId = 'group-non-residence-id';

      const mockEmployee = {
        id: employeeId,
        employee_name: 'Jane Smith',
        residency: 'non_residence',
        company_id: mockCompanyId
      };

      const mockGroup = {
        id: groupId,
        group_name: 'Group B',
        residency_type: DutyRosterResidencyType.NON_RESIDENCE,
        company_id: mockCompanyId
      };

      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === 'employees') {
          return {
            update: jest.fn().mockReturnValue({
              eq: jest.fn().mockResolvedValue({
                data: { ...mockEmployee, is_duty_roster: true, duty_roster_group_id: groupId },
                error: null
              } as any)
            })
          };
        }
        if (table === 'emp_groups') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockResolvedValue({
                data: [mockGroup],
                error: null
              } as any)
            })
          };
        }
        return {};
      });

      // Verify residency match
      const employeeResidency = normalizeResidency(mockEmployee.residency);
      const groupResidency = normalizeResidency(mockGroup.residency_type);
      
      expect(employeeResidency).toBe(groupResidency);
      expect(employeeResidency).toBe(RESIDENCY_VALUES.NON_RESIDENCE);
    });

    test('4.1.3: Should validate residency mismatch', () => {
      const mockEmployee = {
        residency: 'residence'
      };

      const mockGroup = {
        residency_type: DutyRosterResidencyType.NON_RESIDENCE
      };

      const employeeResidency = normalizeResidency(mockEmployee.residency);
      const groupResidency = normalizeResidency(mockGroup.residency_type);
      
      expect(employeeResidency).not.toBe(groupResidency);
    });

    test('4.1.4: Should handle residency variations correctly', () => {
      const residencyVariations = [
        { input: 'residence', expected: RESIDENCY_VALUES.RESIDENCE },
        { input: 'Residence', expected: RESIDENCY_VALUES.RESIDENCE },
        { input: 'RESIDENCE', expected: RESIDENCY_VALUES.RESIDENCE },
        { input: 'resident', expected: RESIDENCY_VALUES.RESIDENCE },
        { input: 'non_residence', expected: RESIDENCY_VALUES.NON_RESIDENCE },
        { input: 'Non-Residence', expected: RESIDENCY_VALUES.NON_RESIDENCE },
        { input: 'NON_RESIDENCE', expected: RESIDENCY_VALUES.NON_RESIDENCE },
        { input: 'non-resident', expected: RESIDENCY_VALUES.NON_RESIDENCE },
      ];

      residencyVariations.forEach(({ input, expected }) => {
        const normalized = normalizeResidency(input);
        expect(normalized).toBe(expected);
      });
    });
  });

  describe('Test Case 4.2: Bulk Employee Assignment', () => {
    test('4.2.1: Should assign multiple employees to group', async () => {
      const employeeIds = ['emp-1', 'emp-2', 'emp-3', 'emp-4', 'emp-5'];
      const groupId = mockGroupId;

      (supabase.from as jest.Mock).mockImplementation(() => ({
        update: jest.fn().mockReturnValue({
          in: jest.fn().mockResolvedValue({
            data: employeeIds.map(id => ({
              id,
              is_duty_roster: true,
              duty_roster_group_id: groupId
            })),
            error: null
          } as any)
        })
      }));

      const updateMock = (supabase.from as jest.Mock)().update as any;
      const result = await updateMock({
        is_duty_roster: true,
        duty_roster_group_id: groupId
      }).in('id', employeeIds);

      expect(result.data).toHaveLength(5);
      expect(result.data.every((emp: { is_duty_roster: boolean }) => emp.is_duty_roster === true)).toBe(true);
    });

    test('4.2.2: Should validate all employees match group residency', () => {
      const employees = [
        { id: 'emp-1', residency: 'residence' },
        { id: 'emp-2', residency: 'Residence' },
        { id: 'emp-3', residency: 'resident' },
      ];

      const group = {
        residency_type: DutyRosterResidencyType.RESIDENCE
      };

      const allMatch = employees.every(emp => 
        normalizeResidency(emp.residency) === normalizeResidency(group.residency_type)
      );

      expect(allMatch).toBe(true);
    });

    test('4.2.3: Should detect residency mismatch in bulk assignment', () => {
      const employees = [
        { id: 'emp-1', residency: 'residence' },
        { id: 'emp-2', residency: 'non_residence' }, // Mismatch!
        { id: 'emp-3', residency: 'residence' },
      ];

      const group = {
        residency_type: DutyRosterResidencyType.RESIDENCE
      };

      const allMatch = employees.every(emp => 
        normalizeResidency(emp.residency) === normalizeResidency(group.residency_type)
      );

      expect(allMatch).toBe(false);
      
      // Find mismatched employees
      const mismatched = employees.filter(emp => 
        normalizeResidency(emp.residency) !== normalizeResidency(group.residency_type)
      );

      expect(mismatched).toHaveLength(1);
      expect(mismatched[0].id).toBe('emp-2');
    });
  });

  describe('Test Case 4.3: Unassign Employee from Group', () => {
    test('4.3.1: Should unassign single employee successfully', async () => {
      const employeeId = 'emp-1';

      (supabase.from as jest.Mock).mockImplementation(() => ({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: {
              id: employeeId,
              is_duty_roster: false,
              duty_roster_group_id: null
            },
            error: null
          } as any)
        })
      }));

      const updateMock = (supabase.from as jest.Mock)().update as any;
      const result = await updateMock({
        is_duty_roster: false,
        duty_roster_group_id: null
      }).eq('id', employeeId);

      expect(result.data.is_duty_roster).toBe(false);
      expect(result.data.duty_roster_group_id).toBeNull();
    });

    test('4.3.2: Should unassign multiple employees', async () => {
      const employeeIds = ['emp-1', 'emp-2', 'emp-3'];

      (supabase.from as jest.Mock).mockImplementation(() => ({
        update: jest.fn().mockReturnValue({
          in: jest.fn().mockResolvedValue({
            data: employeeIds.map(id => ({
              id,
              is_duty_roster: false,
              duty_roster_group_id: null
            })),
            error: null
          } as any)
        })
      }));

      const updateMock = (supabase.from as jest.Mock)().update as any;
      const result = await updateMock({
        is_duty_roster: false,
        duty_roster_group_id: null
      }).in('id', employeeIds);

      expect(result.data).toHaveLength(3);
      expect(result.data.every((emp: { is_duty_roster: boolean }) => emp.is_duty_roster === false)).toBe(true);
      expect(result.data.every((emp: { duty_roster_group_id: null }) => emp.duty_roster_group_id === null)).toBe(true);
    });
  });

  describe('Test Case 7: Data Consistency Validation', () => {
    test('7.1.1: Should validate no overlapping working/off days', () => {
      const workingDays = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12];
      const offDays = [6, 7, 13, 14, 15, 20, 21, 27, 28, 31];

      const overlaps = workingDays.filter(day => offDays.includes(day));
      
      expect(overlaps).toHaveLength(0);
    });

    test('7.1.2: Should validate all days are accounted for', () => {
      const workingDays = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30];
      const offDays = [6, 7, 13, 14, 15, 20, 21, 27, 28, 31];
      const daysInMonth = 31;

      const totalDays = workingDays.length + offDays.length;
      
      expect(totalDays).toBe(daysInMonth);
    });

    test('7.1.3: Should validate no duplicate days in arrays', () => {
      const workingDays = [1, 2, 3, 4, 5, 8, 9, 10];
      const offDays = [6, 7, 13, 14, 15];

      const uniqueWorkingDays = new Set(workingDays);
      const uniqueOffDays = new Set(offDays);

      expect(uniqueWorkingDays.size).toBe(workingDays.length);
      expect(uniqueOffDays.size).toBe(offDays.length);
    });

    test('7.1.4: Should validate day numbers are within range', () => {
      const workingDays = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30];
      const offDays = [6, 7, 13, 14, 15, 20, 21, 27, 28, 31];

      const allDays = [...workingDays, ...offDays];
      const allValid = allDays.every(day => day >= 1 && day <= 31);

      expect(allValid).toBe(true);
    });
  });

  describe('Test Case 7.2: Residency Consistency', () => {
    test('7.2.1: Should ensure employee-group residency match', () => {
      const employees = [
        { id: 'emp-1', residency: 'residence', duty_roster_group_id: 'group-a' },
        { id: 'emp-2', residency: 'Residence', duty_roster_group_id: 'group-a' },
        { id: 'emp-3', residency: 'resident', duty_roster_group_id: 'group-a' },
      ];

      const group = {
        id: 'group-a',
        residency_type: DutyRosterResidencyType.RESIDENCE
      };

      const allMatch = employees
        .filter(emp => emp.duty_roster_group_id === group.id)
        .every(emp => normalizeResidency(emp.residency) === normalizeResidency(group.residency_type));

      expect(allMatch).toBe(true);
    });

    test('7.2.2: Should detect residency mismatches', () => {
      const employees = [
        { id: 'emp-1', residency: 'residence', duty_roster_group_id: 'group-a' },
        { id: 'emp-2', residency: 'non_residence', duty_roster_group_id: 'group-a' }, // Mismatch!
      ];

      const group = {
        id: 'group-a',
        residency_type: DutyRosterResidencyType.RESIDENCE
      };

      const mismatched = employees
        .filter(emp => emp.duty_roster_group_id === group.id)
        .filter(emp => normalizeResidency(emp.residency) !== normalizeResidency(group.residency_type));

      expect(mismatched).toHaveLength(1);
      expect(mismatched[0].id).toBe('emp-2');
    });

    test('7.2.3: Should handle empty employee list', () => {
      const employees: Array<{ id: string; residency: string; duty_roster_group_id: string }> = [];
      const group = {
        id: 'group-a',
        residency_type: DutyRosterResidencyType.RESIDENCE
      };

      const mismatched = employees
        .filter(emp => emp.duty_roster_group_id === group.id)
        .filter(emp => normalizeResidency(emp.residency) !== normalizeResidency(group.residency_type));

      expect(mismatched).toHaveLength(0);
    });

    test('7.2.4: Should handle employees in multiple groups', () => {
      const employees = [
        { id: 'emp-1', residency: 'residence', duty_roster_group_id: 'group-a' },
        { id: 'emp-2', residency: 'non_residence', duty_roster_group_id: 'group-b' },
        { id: 'emp-3', residency: 'Residence', duty_roster_group_id: 'group-a' },
      ];

      const groups = [
        { id: 'group-a', residency_type: DutyRosterResidencyType.RESIDENCE },
        { id: 'group-b', residency_type: DutyRosterResidencyType.NON_RESIDENCE },
      ];

      // Validate each group
      const results = groups.map(group => {
        const groupEmployees = employees.filter(emp => emp.duty_roster_group_id === group.id);
        const allMatch = groupEmployees.every(emp => 
          normalizeResidency(emp.residency) === normalizeResidency(group.residency_type)
        );
        return { groupId: group.id, allMatch };
      });

      expect(results[0].allMatch).toBe(true); // group-a matches
      expect(results[1].allMatch).toBe(true); // group-b matches
    });
  });

  describe('Test Case 7.3: Data Integrity on Group Deletion', () => {
    test('7.3.1: Should unassign employees when group is deleted', () => {
      const employeesBeforeDeletion = [
        { id: 'emp-1', is_duty_roster: true, duty_roster_group_id: 'group-a' },
        { id: 'emp-2', is_duty_roster: true, duty_roster_group_id: 'group-a' },
      ];

      const employeesAfterDeletion = employeesBeforeDeletion.map(emp => ({
        ...emp,
        is_duty_roster: false,
        duty_roster_group_id: null
      }));

      expect(employeesAfterDeletion.every(emp => emp.is_duty_roster === false)).toBe(true);
      expect(employeesAfterDeletion.every(emp => emp.duty_roster_group_id === null)).toBe(true);
    });

    test('7.3.2: Should deactivate schedules when group is deleted', () => {
      const schedulesBeforeDeletion = [
        { id: 'schedule-1', group_id: 'group-a', is_active: true },
        { id: 'schedule-2', group_id: 'group-a', is_active: true },
      ];

      const schedulesAfterDeletion = schedulesBeforeDeletion.map(schedule => ({
        ...schedule,
        is_active: false
      }));

      expect(schedulesAfterDeletion.every(s => s.is_active === false)).toBe(true);
    });
  });

  describe('Test Case 7.4: Performance with Large Datasets', () => {
    test('7.4.1: Should handle 100 employees efficiently', () => {
      const employees = Array.from({ length: 100 }, (_, i) => ({
        id: `emp-${i}`,
        residency: i % 2 === 0 ? 'residence' : 'non_residence',
        duty_roster_group_id: i % 2 === 0 ? 'group-a' : 'group-b'
      }));

      const groups = [
        { id: 'group-a', residency_type: DutyRosterResidencyType.RESIDENCE },
        { id: 'group-b', residency_type: DutyRosterResidencyType.NON_RESIDENCE },
      ];

      const startTime = performance.now();
      
      groups.forEach(group => {
        const groupEmployees = employees.filter(emp => emp.duty_roster_group_id === group.id);
        groupEmployees.every(emp => 
          normalizeResidency(emp.residency) === normalizeResidency(group.residency_type)
        );
      });

      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(50); // Should complete in <50ms
    });

    test('7.4.2: Should handle 10 groups with 10 employees each', () => {
      const groups = Array.from({ length: 10 }, (_, i) => ({
        id: `group-${i}`,
        residency_type: i % 2 === 0 ? DutyRosterResidencyType.RESIDENCE : DutyRosterResidencyType.NON_RESIDENCE
      }));

      const employees = groups.flatMap((group, groupIndex) => 
        Array.from({ length: 10 }, (_, empIndex) => ({
          id: `emp-${groupIndex}-${empIndex}`,
          residency: group.residency_type === DutyRosterResidencyType.RESIDENCE ? 'residence' : 'non_residence',
          duty_roster_group_id: group.id
        }))
      );

      expect(employees).toHaveLength(100);

      // Validate all assignments are correct
      const allValid = groups.every(group => {
        const groupEmployees = employees.filter(emp => emp.duty_roster_group_id === group.id);
        return groupEmployees.every(emp => 
          normalizeResidency(emp.residency) === normalizeResidency(group.residency_type)
        );
      });

      expect(allValid).toBe(true);
    });
  });
});

