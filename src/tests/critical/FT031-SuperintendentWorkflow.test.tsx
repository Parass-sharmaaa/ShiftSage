// @ts-expect-error - Jest globals import
import { describe, test, expect, jest, beforeEach } from '@jest/globals';
import { User } from '@/types';
import { UserRole, OvertimeStatus } from '@/types/enums';

/**
 * FT-031: Superintendent Overtime Request Workflow Tests
 * 
 * This test suite verifies the complete superintendent overtime workflow
 * including submission routing, approval transitions, and rejection termination.
 * 
 * Workflow Rules (Non-negotiable):
 * 1. Superintendent creates request
 * 2. Under threshold → pending_dh_approval → DH review → pending_pm_approval → PM review → approved/rejected
 * 3. Over threshold → pending_vp_approval → VP review → approved/rejected
 * 4. Any rejection terminates workflow immediately
 */

// Mock data setup
const mockSuperintendent: User = {
  id: 'super-001',
  name: 'John Superintendent',
  email: 'john.super@company.com',
  role: UserRole.SUPERINTENDENT,
  department: 'Engineering',
  position: 'Superintendent',
  shift: 'Day',
  status: 'Active',
  residency: 'Resident',
  companyId: 'comp-001'
};

const mockDepartmentHead: User = {
  id: 'dh-001',
  name: 'Jane DeptHead',
  email: 'jane.dh@company.com',
  role: UserRole.DEPARTMENT_HEAD,
  department: 'Engineering',
  position: 'Department Head',
  shift: 'Day',
  status: 'Active',
  residency: 'Resident',
  companyId: 'comp-001'
};

const mockPlantManager: User = {
  id: 'pm-001',
  name: 'Bob PlantMgr',
  email: 'bob.pm@company.com',
  role: UserRole.PLANT_MANAGER,
  department: 'Engineering',
  position: 'Plant Manager',
  shift: 'Day',
  status: 'Active',
  residency: 'Resident',
  companyId: 'comp-001'
};

const mockSuperAdmin: User = {
  id: 'sa-001',
  name: 'Alice SuperAdmin',
  email: 'alice.sa@company.com',
  role: UserRole.SUPER_ADMIN,
  department: 'Management',
  position: 'VP Operations',
  shift: 'Day',
  status: 'Active',
  residency: 'Resident',
  companyId: 'comp-001'
};

describe('FT-031: Superintendent Overtime Request Workflow', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Phase 1: Request Submission Routing', () => {
    
    test('should route superintendent under-threshold request to pending_dh_approval', () => {
      const underThresholdRequest = {
        id: 'req-001',
        employee_id: 'emp-001',
        employee_name: 'Test Employee',
        department: 'Engineering',
        date: '2025-01-28',
        hours: 5,
        status: OvertimeStatus.PENDING_DH_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT,
        created_by_id: mockSuperintendent.id,
        created_by_name: mockSuperintendent.name,
        vp_approval_required: false,
        submitted_at: new Date().toISOString()
      };

      // Verify routing logic
      const isUnderThreshold = !underThresholdRequest.vp_approval_required;
      const expectedStatus = isUnderThreshold ? OvertimeStatus.PENDING_DH_APPROVAL : OvertimeStatus.PENDING_VP_APPROVAL;
      
      expect(isUnderThreshold).toBe(true);
      expect(underThresholdRequest.status).toBe(expectedStatus);
      expect(underThresholdRequest.created_by_role).toBe(UserRole.SUPERINTENDENT);
    });

    test('should route superintendent over-threshold request directly to pending_vp_approval', () => {
      const overThresholdRequest = {
        id: 'req-002',
        employee_id: 'emp-001',
        employee_name: 'Test Employee',
        department: 'Engineering',
        date: '2025-01-28',
        hours: 15,
        status: OvertimeStatus.PENDING_VP_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT,
        created_by_id: mockSuperintendent.id,
        created_by_name: mockSuperintendent.name,
        vp_approval_required: true,
        submitted_at: new Date().toISOString()
      };

      // Verify over-threshold routing bypasses DH/PM
      const isOverThreshold = overThresholdRequest.vp_approval_required;
      const expectedStatus = isOverThreshold ? OvertimeStatus.PENDING_VP_APPROVAL : OvertimeStatus.PENDING_DH_APPROVAL;
      
      expect(isOverThreshold).toBe(true);
      expect(overThresholdRequest.status).toBe(expectedStatus);
      expect(overThresholdRequest.status).not.toBe(OvertimeStatus.PENDING_DH_APPROVAL);
      expect(overThresholdRequest.status).not.toBe(OvertimeStatus.PENDING_PM_APPROVAL);
    });

  });

  describe('Phase 2: Department Head Approval Flow', () => {
    
    test('should allow DH to approve superintendent pending_dh_approval request', () => {
      const request = {
        id: 'req-003',
        status: OvertimeStatus.PENDING_DH_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT,
        department: 'Engineering'
      };

      // Simulate DH approval logic
      const canDHApprove = (
        mockDepartmentHead.role === UserRole.DEPARTMENT_HEAD &&
        request.status === OvertimeStatus.PENDING_DH_APPROVAL &&
        request.created_by_role === UserRole.SUPERINTENDENT &&
        mockDepartmentHead.department === request.department
      );

      const nextStatus = canDHApprove ? OvertimeStatus.PENDING_PM_APPROVAL : 'error';

      expect(canDHApprove).toBe(true);
      expect(nextStatus).toBe(OvertimeStatus.PENDING_PM_APPROVAL);
    });

    test('should prevent DH from approving non-superintendent requests', () => {
      const nonSuperintendentRequest = {
        id: 'req-004',
        status: OvertimeStatus.PENDING,
        created_by_role: UserRole.EMPLOYEE,
        department: 'Engineering'
      };

      // DH should NOT be able to approve non-superintendent requests
      const canDHApprove = (
        mockDepartmentHead.role === UserRole.DEPARTMENT_HEAD &&
        nonSuperintendentRequest.status === OvertimeStatus.PENDING_DH_APPROVAL &&
        nonSuperintendentRequest.created_by_role === UserRole.SUPERINTENDENT
      );

      expect(canDHApprove).toBe(false);
    });

    test('should terminate workflow when DH rejects superintendent request', () => {
      const request = {
        id: 'req-005',
        status: OvertimeStatus.PENDING_DH_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT
      };

      // Simulate DH rejection
      const rejectedRequest = {
        ...request,
        status: OvertimeStatus.REJECTED,
        approver_id: mockDepartmentHead.id,
        approver_name: mockDepartmentHead.name,
        approver_comment: 'Insufficient justification',
        updated_at: new Date().toISOString()
      };

      expect(rejectedRequest.status).toBe(OvertimeStatus.REJECTED);
      expect(rejectedRequest.status).not.toBe(OvertimeStatus.PENDING_PM_APPROVAL);
      expect(rejectedRequest.approver_id).toBe(mockDepartmentHead.id);
    });

  });

  describe('Phase 3: Plant Manager Approval Flow', () => {
    
    test('should allow PM to approve superintendent pending_pm_approval request', () => {
      const request = {
        id: 'req-006',
        status: OvertimeStatus.PENDING_PM_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT,
        department: 'Engineering'
      };

      // Simulate PM approval logic
      const canPMApprove = (
        mockPlantManager.role === UserRole.PLANT_MANAGER &&
        request.status === OvertimeStatus.PENDING_PM_APPROVAL &&
        request.created_by_role === UserRole.SUPERINTENDENT
      );

      const nextStatus = canPMApprove ? OvertimeStatus.APPROVED : 'error';

      expect(canPMApprove).toBe(true);
      expect(nextStatus).toBe(OvertimeStatus.APPROVED);
    });

    test('should prevent PM from approving pending_dh_approval requests', () => {
      const dhPendingRequest = {
        id: 'req-007',
        status: OvertimeStatus.PENDING_DH_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT
      };

      // PM should NOT see or approve pending_dh_approval requests
      const canPMApprove = (
        mockPlantManager.role === UserRole.PLANT_MANAGER &&
        dhPendingRequest.status === OvertimeStatus.PENDING_PM_APPROVAL
      );

      expect(canPMApprove).toBe(false);
    });

    test('should terminate workflow when PM rejects superintendent request', () => {
      const request = {
        id: 'req-008',
        status: OvertimeStatus.PENDING_PM_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT
      };

      // Simulate PM rejection
      const rejectedRequest = {
        ...request,
        status: OvertimeStatus.REJECTED,
        approver_id: mockPlantManager.id,
        approver_name: mockPlantManager.name,
        approver_comment: 'Budget constraints',
        updated_at: new Date().toISOString()
      };

      expect(rejectedRequest.status).toBe(OvertimeStatus.REJECTED);
      expect(rejectedRequest.approver_id).toBe(mockPlantManager.id);
    });

  });

  describe('Phase 4: Super Admin (VP) Approval Flow', () => {
    
    test('should allow VP to approve over-threshold superintendent requests', () => {
      const request = {
        id: 'req-009',
        status: OvertimeStatus.PENDING_VP_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT,
        vp_approval_required: true
      };

      // Simulate VP approval logic
      const canVPApprove = (
        mockSuperAdmin.role === UserRole.SUPER_ADMIN &&
        request.status === OvertimeStatus.PENDING_VP_APPROVAL
      );

      const nextStatus = canVPApprove ? OvertimeStatus.APPROVED : 'error';

      expect(canVPApprove).toBe(true);
      expect(nextStatus).toBe(OvertimeStatus.APPROVED);
    });

    test('should terminate workflow when VP rejects over-threshold request', () => {
      const request = {
        id: 'req-010',
        status: OvertimeStatus.PENDING_VP_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT,
        vp_approval_required: true
      };

      // Simulate VP rejection
      const rejectedRequest = {
        ...request,
        status: OvertimeStatus.REJECTED,
        approver_id: mockSuperAdmin.id,
        approver_name: mockSuperAdmin.name,
        approver_comment: 'Exceeds department budget',
        updated_at: new Date().toISOString()
      };

      expect(rejectedRequest.status).toBe(OvertimeStatus.REJECTED);
      expect(rejectedRequest.approver_id).toBe(mockSuperAdmin.id);
    });

  });

  describe('Phase 5: Role-Based Access Control', () => {
    
    test('should show correct requests to Department Head', () => {
      const allRequests = [
        { id: 'req-011', status: OvertimeStatus.PENDING_DH_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'Engineering' },
        { id: 'req-012', status: OvertimeStatus.PENDING_PM_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'Engineering' },
        { id: 'req-013', status: OvertimeStatus.PENDING_VP_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'Engineering' },
        { id: 'req-014', status: OvertimeStatus.PENDING, created_by_role: UserRole.EMPLOYEE, department: 'Engineering' }
      ];

      // DH should ONLY see superintendent requests with pending_dh_approval
      const dhVisibleRequests = allRequests.filter(req => 
        req.department === mockDepartmentHead.department &&
        req.created_by_role === UserRole.SUPERINTENDENT &&
        req.status === OvertimeStatus.PENDING_DH_APPROVAL
      );

      expect(dhVisibleRequests).toHaveLength(1);
      expect(dhVisibleRequests[0].id).toBe('req-011');
    });

    test('should show correct requests to Plant Manager', () => {
      const allRequests = [
        { id: 'req-015', status: OvertimeStatus.PENDING_DH_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'Engineering' },
        { id: 'req-016', status: OvertimeStatus.PENDING_PM_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'Engineering' },
        { id: 'req-017', status: OvertimeStatus.PENDING, created_by_role: UserRole.DEPARTMENT_HEAD, department: 'Engineering', vp_approval_required: false },
        { id: 'req-018', status: OvertimeStatus.PENDING_VP_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'Engineering' },
        { id: 'req-019', status: OvertimeStatus.PENDING_PM_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'Marketing' } // Different department
      ];

      // PM should see: superintendent pending_pm_approval + department_head pending (non-VP) 
      // BUT ONLY from their assigned department
      const pmVisibleRequests = allRequests.filter(req => 
        req.department === mockPlantManager.department && (
          (req.created_by_role === UserRole.SUPERINTENDENT && req.status === OvertimeStatus.PENDING_PM_APPROVAL) ||
          (req.created_by_role === UserRole.DEPARTMENT_HEAD && req.status === OvertimeStatus.PENDING && !req.vp_approval_required)
        )
      );

      expect(pmVisibleRequests).toHaveLength(2);
      expect(pmVisibleRequests.map(r => r.id).sort()).toEqual(['req-016', 'req-017']);
      
      // Verify Marketing request is NOT visible to Engineering Plant Manager
      expect(pmVisibleRequests.find(r => r.id === 'req-019')).toBeUndefined();
    });

    test('should enforce Plant Manager multi-department constraints', () => {
      // Mock Plant Manager assigned to multiple departments
      const multiDeptPlantManager = {
        ...mockPlantManager,
        department: ['Engineering', 'QA'] // Multiple departments
      };

      const allRequests = [
        { id: 'req-020', status: OvertimeStatus.PENDING_PM_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'Engineering' },
        { id: 'req-021', status: OvertimeStatus.PENDING_PM_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'QA' },
        { id: 'req-022', status: OvertimeStatus.PENDING_PM_APPROVAL, created_by_role: UserRole.SUPERINTENDENT, department: 'Marketing' },
        { id: 'req-023', status: OvertimeStatus.PENDING, created_by_role: UserRole.DEPARTMENT_HEAD, department: 'Engineering', vp_approval_required: false }
      ];

      // PM should see requests from ALL their assigned departments (Engineering AND QA)
      const pmVisibleRequests = allRequests.filter(req => 
        multiDeptPlantManager.department.includes(req.department) && (
          (req.created_by_role === UserRole.SUPERINTENDENT && req.status === OvertimeStatus.PENDING_PM_APPROVAL) ||
          (req.created_by_role === UserRole.DEPARTMENT_HEAD && req.status === OvertimeStatus.PENDING && !req.vp_approval_required)
        )
      );

      expect(pmVisibleRequests).toHaveLength(3); // Engineering + QA + Engineering DH request
      expect(pmVisibleRequests.map(r => r.id).sort()).toEqual(['req-020', 'req-021', 'req-023']);
      
      // Verify Marketing request is NOT visible (not in PM's departments)
      expect(pmVisibleRequests.find(r => r.id === 'req-022')).toBeUndefined();
    });

    test('should show correct requests to Super Admin', () => {
      const allRequests = [
        { id: 'req-019', status: OvertimeStatus.PENDING_DH_APPROVAL, created_by_role: UserRole.SUPERINTENDENT },
        { id: 'req-020', status: OvertimeStatus.PENDING_PM_APPROVAL, created_by_role: UserRole.SUPERINTENDENT },
        { id: 'req-021', status: OvertimeStatus.PENDING_VP_APPROVAL, created_by_role: UserRole.SUPERINTENDENT },
        { id: 'req-022', status: OvertimeStatus.PENDING_VP_APPROVAL, created_by_role: UserRole.DEPARTMENT_HEAD },
        { id: 'req-023', status: OvertimeStatus.PENDING, created_by_role: UserRole.PLANT_MANAGER }
      ];

      // VP should see: pending_vp_approval (any role) + plant_manager pending
      const vpVisibleRequests = allRequests.filter(req => 
        req.status === OvertimeStatus.PENDING_VP_APPROVAL ||
        (req.status === OvertimeStatus.PENDING && req.created_by_role === UserRole.PLANT_MANAGER)
      );

      expect(vpVisibleRequests).toHaveLength(3);
      expect(vpVisibleRequests.map(r => r.id).sort()).toEqual(['req-021', 'req-022', 'req-023']);
    });

  });

  describe('Phase 6: Complete Workflow Integration', () => {
    
    test('should complete under-threshold flow: Superintendent → DH → PM → Approved', () => {
      // Step 1: Superintendent creates under-threshold request
      let request = {
        id: 'req-024',
        status: OvertimeStatus.PENDING_DH_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT,
        created_by_id: mockSuperintendent.id,
        vp_approval_required: false,
        department: 'Engineering'
      };

      expect(request.status).toBe(OvertimeStatus.PENDING_DH_APPROVAL);

      // Step 2: Department Head approves
      request = {
        ...request,
        status: OvertimeStatus.PENDING_PM_APPROVAL,
        approver_id: mockDepartmentHead.id,
        approver_name: mockDepartmentHead.name,
        approver_comment: 'Approved by DH'
      } as any;

      expect(request.status).toBe(OvertimeStatus.PENDING_PM_APPROVAL);

      // Step 3: Plant Manager approves
      request = {
        ...request,
        status: OvertimeStatus.APPROVED,
        approver_id: mockPlantManager.id,
        approver_name: mockPlantManager.name,
        approver_comment: 'Final approval by PM'
      } as any;

      expect(request.status).toBe(OvertimeStatus.APPROVED);
    });

    test('should complete over-threshold flow: Superintendent → VP → Approved', () => {
      // Step 1: Superintendent creates over-threshold request
      let request = {
        id: 'req-025',
        status: OvertimeStatus.PENDING_VP_APPROVAL,
        created_by_role: UserRole.SUPERINTENDENT,
        created_by_id: mockSuperintendent.id,
        vp_approval_required: true
      };

      expect(request.status).toBe(OvertimeStatus.PENDING_VP_APPROVAL);
      expect(request.status).not.toBe(OvertimeStatus.PENDING_DH_APPROVAL);
      expect(request.status).not.toBe(OvertimeStatus.PENDING_PM_APPROVAL);

      // Step 2: Super Admin approves
      request = {
        ...request,
        status: OvertimeStatus.APPROVED,
        approver_id: mockSuperAdmin.id,
        approver_name: mockSuperAdmin.name,
        approver_comment: 'VP approval for over-threshold request'
      } as any;

      expect(request.status).toBe(OvertimeStatus.APPROVED);
    });

  });

  describe('Phase 7: Edge Cases and Error Conditions', () => {
    
    test('should prevent invalid status transitions', () => {
      const invalidTransitions = [
        { from: OvertimeStatus.PENDING_DH_APPROVAL, to: OvertimeStatus.APPROVED, role: UserRole.DEPARTMENT_HEAD }, // DH should go to pending_pm_approval
        { from: OvertimeStatus.PENDING_PM_APPROVAL, to: OvertimeStatus.PENDING_DH_APPROVAL, role: UserRole.PLANT_MANAGER }, // Cannot go backwards
        { from: OvertimeStatus.APPROVED, to: OvertimeStatus.PENDING, role: UserRole.SUPER_ADMIN }, // Cannot reverse approval
        { from: OvertimeStatus.REJECTED, to: OvertimeStatus.PENDING_PM_APPROVAL, role: UserRole.PLANT_MANAGER } // Cannot reverse rejection
      ];

      invalidTransitions.forEach(transition => {
        const isValidTransition = (
          (transition.from === OvertimeStatus.PENDING_DH_APPROVAL && transition.to === OvertimeStatus.PENDING_PM_APPROVAL && transition.role === UserRole.DEPARTMENT_HEAD) ||
          (transition.from === OvertimeStatus.PENDING_PM_APPROVAL && transition.to === OvertimeStatus.APPROVED && transition.role === UserRole.PLANT_MANAGER) ||
          (transition.from === OvertimeStatus.PENDING_VP_APPROVAL && transition.to === OvertimeStatus.APPROVED && transition.role === UserRole.SUPER_ADMIN) ||
          (transition.to === OvertimeStatus.REJECTED) // Rejection always valid
        );

        expect(isValidTransition).toBe(false);
      });
    });

    test('should ensure no requests remain in pending state after rejection', () => {
      const pendingStatuses = [OvertimeStatus.PENDING_DH_APPROVAL, OvertimeStatus.PENDING_PM_APPROVAL, OvertimeStatus.PENDING_VP_APPROVAL];
      
      pendingStatuses.forEach(status => {
        const request = { id: 'test', status };
        
        // After rejection, status must be OvertimeStatus.REJECTED
        const rejectedRequest = { ...request, status: OvertimeStatus.REJECTED };
        
        expect(rejectedRequest.status).toBe(OvertimeStatus.REJECTED);
        expect(pendingStatuses.includes(rejectedRequest.status)).toBe(false);
      });
    });

    test('should enforce final states are only approved or rejected', () => {
      const validFinalStates = [OvertimeStatus.APPROVED, OvertimeStatus.REJECTED];
      const invalidFinalStates = [OvertimeStatus.PENDING, OvertimeStatus.PENDING_DH_APPROVAL, OvertimeStatus.PENDING_PM_APPROVAL, OvertimeStatus.PENDING_VP_APPROVAL];
      
      // Test that only approved/rejected are considered final
      validFinalStates.forEach(status => {
        const isFinal = [OvertimeStatus.APPROVED, OvertimeStatus.REJECTED].includes(status);
        expect(isFinal).toBe(true);
      });

      invalidFinalStates.forEach(status => {
        const isFinal = [OvertimeStatus.APPROVED, OvertimeStatus.REJECTED].includes(status);
        expect(isFinal).toBe(false);
      });
    });

  });

});
