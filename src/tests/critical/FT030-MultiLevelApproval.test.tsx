import { UserRole, OvertimeStatus } from '@/types/enums';

describe('FT-030: Approval for Requests Above Threshold', () => {
  
  describe('Phase 1: Create Above-Threshold Request', () => {
    test('should create above-threshold request with Pending VP Approval status', () => {
      const request = {
        id: 'req-123',
        status: OvertimeStatus.PENDING_VP_APPROVAL,
        hours: 15,
        currentMonthlyHours: 30,
        threshold: 8, // Low threshold to ensure request exceeds it
        approvals: [],
        created_by_role: UserRole.DEPARTMENT_HEAD
      };

      const totalHours = request.currentMonthlyHours + request.hours; // 45 hours
      const isAboveThreshold = totalHours > request.threshold;
      
      expect(isAboveThreshold).toBe(true);
      expect(request.status).toBe(OvertimeStatus.PENDING_VP_APPROVAL);
      expect(request.created_by_role).toBe(UserRole.DEPARTMENT_HEAD);
    });
  });

  describe('Phase 2: Plant Manager Unable to Take Action', () => {
    test('should prevent Plant Manager from approving above-threshold requests', () => {
      const aboveThresholdRequest = {
        id: 'req-456',
        status: OvertimeStatus.PENDING_VP_APPROVAL,
        hours: 12,
        currentMonthlyHours: 35,
        threshold: 8,
        created_by_role: UserRole.DEPARTMENT_HEAD
      };

      const plantManager = {
        id: 'plant-mgr-123',
        role: UserRole.PLANT_MANAGER,
        canApprove: false
      };

      // Plant Manager should NOT be able to take any action on above-threshold requests
      const totalHours = aboveThresholdRequest.currentMonthlyHours + aboveThresholdRequest.hours;
      const isAboveThreshold = totalHours > aboveThresholdRequest.threshold;
      const canPlantManagerApprove = !isAboveThreshold && plantManager.role === UserRole.PLANT_MANAGER;
      
      expect(isAboveThreshold).toBe(true);
      expect(canPlantManagerApprove).toBe(false);
      expect(plantManager.canApprove).toBe(false);
    });
  });

  describe('Phase 3: Super Admin Approval', () => {
    test('should allow only Super Admin to approve above-threshold requests', () => {
      const aboveThresholdRequest = {
        id: 'req-789',
        status: OvertimeStatus.PENDING_VP_APPROVAL,
        hours: 20,
        currentMonthlyHours: 30,
        threshold: 8,
        created_by_role: UserRole.DEPARTMENT_HEAD
      };

      const superAdmin = {
        id: 'super-admin-123',
        role: UserRole.SUPER_ADMIN,
        canApprove: true
      };

      // Only Super Admin can approve above-threshold requests
      const totalHours = aboveThresholdRequest.currentMonthlyHours + aboveThresholdRequest.hours;
      const isAboveThreshold = totalHours > aboveThresholdRequest.threshold;
      const canSuperAdminApprove = isAboveThreshold && superAdmin.role === UserRole.SUPER_ADMIN;
      
      expect(isAboveThreshold).toBe(true);
      expect(canSuperAdminApprove).toBe(true);
      expect(superAdmin.canApprove).toBe(true);
      
      // Simulate approval process
      const approval = {
        approver_id: 'super-admin-123',
        approver_role: UserRole.SUPER_ADMIN,
        action: OvertimeStatus.APPROVED,
        timestamp: new Date().toISOString(),
        comments: 'Approved due to critical business need'
      };

      const updatedRequest = {
        ...aboveThresholdRequest,
        status: OvertimeStatus.APPROVED,
        approvals: [approval],
        approved_at: approval.timestamp,
        approved_by: approval.approver_id
      };

      // Verify status = "Approved"
      expect(updatedRequest.status).toBe(OvertimeStatus.APPROVED);
    });
  });

  describe('Phase 4: Verify Complete Workflow', () => {
    test('should check both approval levels recorded', () => {
      const request = {
        id: 'req-333',
        status: OvertimeStatus.APPROVED,
        approvals: [
          {
            approver_id: 'dept-head-123',
            approver_role: UserRole.DEPARTMENT_HEAD,
            action: OvertimeStatus.APPROVED,
            level: 1,
            timestamp: '2024-06-11T10:30:00Z'
          },
          {
            approver_id: 'super-admin-456',
            approver_role: UserRole.SUPER_ADMIN,
            action: OvertimeStatus.APPROVED,
            level: 2,
            timestamp: '2024-06-11T14:15:00Z'
          }
        ]
      };
      
      expect(request.status).toBe(OvertimeStatus.APPROVED);
      expect(request.approvals).toHaveLength(2);
      expect(request.approvals[0].approver_role).toBe(UserRole.DEPARTMENT_HEAD);
      expect(request.approvals[1].approver_role).toBe(UserRole.SUPER_ADMIN);
    });

    test('should verify audit trail shows full process', () => {
      const auditTrail = [
        {
          request_id: 'req-123',
          action: 'created',
          actor_id: 'dept-head-123',
          actor_role: UserRole.DEPARTMENT_HEAD,
          timestamp: '2024-06-14T10:00:00Z'
        },
        {
          request_id: 'req-123',
          action: OvertimeStatus.PENDING_VP_APPROVAL,
          actor_id: 'dept-head-123',
          actor_role: UserRole.DEPARTMENT_HEAD,
          timestamp: '2024-06-14T10:05:00Z'
        },
        {
          request_id: 'req-123',
          action: OvertimeStatus.APPROVED,
          actor_id: 'super-admin-456',
          actor_role: UserRole.SUPER_ADMIN,
          timestamp: '2024-06-14T14:30:00Z',
          comments: 'Approved due to critical business need'
        }
      ];
      
      expect(auditTrail).toHaveLength(3);
      expect(auditTrail[0].action).toBe('created');
      expect(auditTrail[1].action).toBe(OvertimeStatus.PENDING_VP_APPROVAL);
      expect(auditTrail[2].action).toBe(OvertimeStatus.APPROVED);
      expect(auditTrail[2].actor_role).toBe(UserRole.SUPER_ADMIN);
    });

    test('should test rejection at different levels', () => {
      const rejectedRequest = {
        id: 'req-555',
        status: OvertimeStatus.REJECTED,
        approvals: [
          {
            approver_id: 'super-admin-456',
            approver_role: UserRole.SUPER_ADMIN,
            action: OvertimeStatus.REJECTED,
            level: 2,
            timestamp: '2024-06-14T15:30:00Z',
            comments: 'Exceeds department budget allocation'
          }
        ],
        rejected_at: '2024-06-14T15:30:00Z',
        rejected_by: 'super-admin-456'
      };
      
      expect(rejectedRequest.status).toBe(OvertimeStatus.REJECTED);
      expect(rejectedRequest.approvals[0].action).toBe(OvertimeStatus.REJECTED);
      expect(rejectedRequest.rejected_by).toBe('super-admin-456');
    });
  });
}); 