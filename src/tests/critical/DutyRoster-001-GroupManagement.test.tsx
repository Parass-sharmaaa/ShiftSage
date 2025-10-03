/**
 * DutyRoster-001: Group Management Tests
 * 
 * Tests for creating, editing, and deleting duty roster groups
 * Covers residency validation, duplicate prevention, and data consistency
 */

import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import { DutyRosterResidencyType } from '@/types/enums';
import { supabase } from '@/integrations/supabase/client';

// Mock Supabase
jest.mock('@/integrations/supabase/client');

// Import service after mocking
import { DutyRosterService } from '@/services/dutyRosterService';

describe('DutyRoster-001: Group Management', () => {
  const mockCompanyId = 'test-company-id';
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Test Case 1.1: Create Duty Roster Group', () => {
    test('1.1.1: Should create residence group successfully', async () => {
      const mockGroupData = {
        group_name: 'Group A',
        company_id: mockCompanyId,
        residency_type: DutyRosterResidencyType.RESIDENCE,
        is_active: true
      };

      const mockResponse = {
        id: 'group-a-id',
        ...mockGroupData,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z'
      };

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockResponse,
              error: null
            } as any)
          } as any)
        } as any)
      });

      const result = await DutyRosterService.createGroup(mockGroupData);

      expect(result).toEqual(mockResponse);
      expect(result.residency_type).toBe(DutyRosterResidencyType.RESIDENCE);
      expect(result.group_name).toBe('Group A');
      expect(result.is_active).toBe(true);
    });

    test('1.1.2: Should create non-residence group successfully', async () => {
      const mockGroupData = {
        group_name: 'Group B',
        company_id: mockCompanyId,
        residency_type: DutyRosterResidencyType.NON_RESIDENCE,
        is_active: true
      };

      const mockResponse = {
        id: 'group-b-id',
        ...mockGroupData,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z'
      };

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockResponse,
              error: null
            } as any)
          } as any)
        } as any)
      });

      const result = await DutyRosterService.createGroup(mockGroupData);

      expect(result).toEqual(mockResponse);
      expect(result.residency_type).toBe(DutyRosterResidencyType.NON_RESIDENCE);
    });

    test('1.1.3: Should reject duplicate group name', async () => {
      const mockGroupData = {
        group_name: 'Group A',
        company_id: mockCompanyId,
        residency_type: DutyRosterResidencyType.RESIDENCE,
        is_active: true
      };

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: null,
              error: {
                code: '23505',
                message: 'duplicate key value violates unique constraint'
              }
            } as any)
          } as any)
        } as any)
      });

      await expect(DutyRosterService.createGroup(mockGroupData)).rejects.toThrow();
    });

    test('1.1.4: Should validate required fields', async () => {
      const invalidGroupData = {
        group_name: '',
        company_id: mockCompanyId,
        residency_type: DutyRosterResidencyType.RESIDENCE,
        is_active: true
      };

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: null,
              error: {
                message: 'Group name cannot be empty'
              }
            } as any)
          } as any)
        } as any)
      });

      await expect(DutyRosterService.createGroup(invalidGroupData)).rejects.toThrow();
    });
  });

  describe('Test Case 1.2: Edit Duty Roster Group', () => {
    test('1.2.1: Should update group name successfully', async () => {
      const groupId = 'group-a-id';
      const updatedData = {
        group_name: 'Group A Updated'
      };

      const mockResponse = {
        id: groupId,
        group_name: 'Group A Updated',
        company_id: mockCompanyId,
        residency_type: DutyRosterResidencyType.RESIDENCE,
        is_active: true,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T12:00:00Z'
      };

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: mockResponse,
                error: null
              })
            } as any)
          } as any)
        } as any)
      });

      const result = await DutyRosterService.updateGroup(groupId, updatedData);

      expect(result.group_name).toBe('Group A Updated');
      expect(result.id).toBe(groupId);
    });

    test('1.2.2: Should update residency type', async () => {
      const groupId = 'group-a-id';
      const updatedData = {
        group_name: 'Group A', // Required by validation
        residency_type: DutyRosterResidencyType.NON_RESIDENCE
      };

      const mockResponse = {
        id: groupId,
        group_name: 'Group A',
        company_id: mockCompanyId,
        residency_type: DutyRosterResidencyType.NON_RESIDENCE,
        is_active: true,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T12:00:00Z'
      };

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: mockResponse,
                error: null
              })
            } as any)
          } as any)
        } as any)
      });

      const result = await DutyRosterService.updateGroup(groupId, updatedData);

      expect(result.residency_type).toBe(DutyRosterResidencyType.NON_RESIDENCE);
    });
  });

  describe('Test Case 1.3: Delete Duty Roster Group', () => {
    test('1.3.1: Should soft delete group successfully', async () => {
      const groupId = 'group-a-id';

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: { id: groupId, is_active: false },
            error: null
          } as any)
        } as any)
      });

      await expect(DutyRosterService.deleteGroup(groupId)).resolves.not.toThrow();
    });

    test('1.3.2: Should handle deletion errors gracefully', async () => {
      const groupId = 'group-a-id';

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: {
              message: 'Group not found'
            }
          } as any)
        } as any)
      });

      await expect(DutyRosterService.deleteGroup(groupId)).rejects.toThrow('Failed to delete group');
    });

    test('1.3.3: Should set is_active to false', async () => {
      const groupId = 'group-a-id';
      const updateMock = jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({
          data: { id: groupId, is_active: false },
          error: null
        } as any)
      });

      (supabase.from as jest.Mock).mockReturnValue({
        update: updateMock
      });

      await DutyRosterService.deleteGroup(groupId);

      // Verify update was called with is_active: false
      expect(updateMock).toHaveBeenCalledWith({ is_active: false });
    });
  });

  describe('Test Case 1.4: Group Statistics and Listing', () => {
    test('1.4.1: Should fetch all groups for company', async () => {
      const mockGroups = [
        {
          id: 'group-a-id',
          group_name: 'Group A',
          company_id: mockCompanyId,
          residency_type: DutyRosterResidencyType.RESIDENCE,
          is_active: true,
          created_at: '2025-01-01T00:00:00Z',
          updated_at: '2025-01-01T00:00:00Z'
        },
        {
          id: 'group-b-id',
          group_name: 'Group B',
          company_id: mockCompanyId,
          residency_type: DutyRosterResidencyType.NON_RESIDENCE,
          is_active: true,
          created_at: '2025-01-01T00:00:00Z',
          updated_at: '2025-01-01T00:00:00Z'
        }
      ];

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({
                data: mockGroups,
                error: null
              })
            } as any)
          } as any)
        } as any)
      });

      const result = await DutyRosterService.fetchGroups(mockCompanyId);

      expect(result).toHaveLength(2);
      expect(result[0].residency_type).toBe(DutyRosterResidencyType.RESIDENCE);
      expect(result[1].residency_type).toBe(DutyRosterResidencyType.NON_RESIDENCE);
    });

    test('1.4.2: Should count groups by residency type', async () => {
      const mockGroups = [
        { id: '1', residency_type: DutyRosterResidencyType.RESIDENCE },
        { id: '2', residency_type: DutyRosterResidencyType.RESIDENCE },
        { id: '3', residency_type: DutyRosterResidencyType.NON_RESIDENCE }
      ];

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({
                data: mockGroups,
                error: null
              })
            } as any)
          } as any)
        } as any)
      });

      const result = await DutyRosterService.fetchGroups(mockCompanyId);

      const residenceCount = result.filter(
        g => g.residency_type === DutyRosterResidencyType.RESIDENCE
      ).length;
      const nonResidenceCount = result.filter(
        g => g.residency_type === DutyRosterResidencyType.NON_RESIDENCE
      ).length;

      expect(residenceCount).toBe(2);
      expect(nonResidenceCount).toBe(1);
    });
  });
});

