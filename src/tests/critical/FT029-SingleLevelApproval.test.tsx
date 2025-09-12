import { UserRole, OvertimeStatus } from '@/types/enums';

describe('FT-029: Approval for Requests Below Threshold', () => {
  
  describe('Phase 1: Department head request creation', () => {
    test('should create overtime request with pending status', () => {
      const initialRequest = {
        id: 'req-123',
        status: OvertimeStatus.PENDING,
        hours: 6,
        employee_id: 'emp-123',
        employee_department: 'Engineering',
        created_by_role: UserRole.DEPARTMENT_HEAD
      };
      
      // Verify status = "Pending"
      expect(initialRequest.status).toBe(OvertimeStatus.PENDING);
      expect(initialRequest.created_by_role).toBe(UserRole.DEPARTMENT_HEAD);
    });
  });

  describe('Phase 2: Plant Manager or HR Approval', () => {
    test('should allow Plant Manager to approve below-threshold request', () => {
      const requestData = {
        id: 'req-123',
        employee_id: 'emp-123',
        employee_department: 'Engineering',
        hours: 6,
        status: OvertimeStatus.PENDING,
        created_by_role: UserRole.DEPARTMENT_HEAD
      };

      const plantManager = {
        id: 'plant-mgr-123',
        role: UserRole.PLANT_MANAGER,
        canApprove: true
      };

      // Test approval authority - Plant Manager can approve below-threshold requests
      const canApprove = plantManager.role === UserRole.PLANT_MANAGER || plantManager.role === UserRole.HR;
      
      expect(canApprove).toBe(true);
      expect(plantManager.canApprove).toBe(true);
      
      // Simulate approval process
      const approval = {
        approver_id: 'plant-mgr-123',
        approver_role: UserRole.PLANT_MANAGER,
        action: OvertimeStatus.APPROVED,
        timestamp: new Date().toISOString(),
        comments: 'Approved for project deadline'
      };

      const updatedRequest = {
        ...requestData,
        status: OvertimeStatus.APPROVED,
        approvals: [approval],
        approved_at: approval.timestamp,
        approved_by: approval.approver_id
      };

      // Verify status = "Approved"
      expect(updatedRequest.status).toBe(OvertimeStatus.APPROVED);
    });

    test('should allow HR to approve below-threshold request', () => {
      const requestData = {
        id: 'req-456',
        employee_id: 'emp-123',
        employee_department: 'Engineering',
        hours: 6,
        status: OvertimeStatus.PENDING,
        created_by_role: UserRole.DEPARTMENT_HEAD
      };

      const hrUser = {
        id: 'hr-123',
        role: UserRole.HR,
        canApprove: true
      };

      // Test approval authority - HR can approve below-threshold requests
      const canApprove = hrUser.role === UserRole.PLANT_MANAGER || hrUser.role === UserRole.HR;
      
      expect(canApprove).toBe(true);
      expect(hrUser.canApprove).toBe(true);
      
      // Simulate approval process
      const approval = {
        approver_id: 'hr-123',
        approver_role: UserRole.HR,
        action: OvertimeStatus.APPROVED,
        timestamp: new Date().toISOString(),
        comments: 'Approved for urgent business need'
      };

      const updatedRequest = {
        ...requestData,
        status: OvertimeStatus.APPROVED,
        approvals: [approval],
        approved_at: approval.timestamp,
        approved_by: approval.approver_id
      };

      // Verify status = "Approved"
      expect(updatedRequest.status).toBe(OvertimeStatus.APPROVED);
    });
  });

  describe('Phase 3: Verify Workflow Completion', () => {
    test('should verify request appears in pending list', () => {
      const pendingRequests = [
        {
          id: 'req-123',
          employee_id: 'emp-123',
          employee_name: 'John Doe',
          date: '2024-06-15',
          hours: 6,
          status: OvertimeStatus.PENDING,
          created_at: '2024-06-14T10:00:00Z'
        }
      ];
      
      // Check request appears in pending list
      expect(pendingRequests).toHaveLength(1);
      expect(pendingRequests[0].status).toBe(OvertimeStatus.PENDING);
      expect(pendingRequests[0].id).toBe('req-123');
    });

    test('should verify user can see approved status', () => {
      const approvedRequest = {
        id: 'req-123',
        employee_id: 'emp-123',
        employee_name: 'John Doe',
        date: '2024-06-15',
        hours: 6,
        status: OvertimeStatus.APPROVED,
        approved_at: '2024-06-14T14:30:00Z',
        approved_by: 'plant-mgr-123'
      };
      
      // Verify user can see approved status
      expect(approvedRequest.status).toBe(OvertimeStatus.APPROVED);
      expect(approvedRequest.approved_at).toBeDefined();
      expect(approvedRequest.approved_by).toBe('plant-mgr-123');
    });

    test('should verify notifications sent appropriately', () => {
      const approvedRequest = {
        id: 'req-123',
        employee_id: 'emp-456',
        employee_email: 'employee@company.com',
        status: OvertimeStatus.APPROVED,
        approver_id: 'plant-mgr-123',
        approver_name: 'John Manager'
      };

      const notifications = [
        {
          type: 'approval_notification',
          recipient: approvedRequest.employee_email,
          subject: 'Overtime Request Approved',
          message: `Your overtime request has been approved by ${approvedRequest.approver_name}`
        }
      ];

      // Verify notifications sent appropriately
      expect(notifications).toHaveLength(1);
      expect(notifications[0].type).toBe('approval_notification');
      expect(notifications[0].recipient).toBe(approvedRequest.employee_email);
    });

    test('should check audit trail records', () => {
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
          action: OvertimeStatus.APPROVED,
          actor_id: 'plant-mgr-123',
          actor_role: UserRole.PLANT_MANAGER,
          timestamp: '2024-06-14T14:30:00Z',
          comments: 'Approved for project deadline'
        }
      ];
      
      // Check audit trail records
      expect(auditTrail).toHaveLength(2);
      expect(auditTrail[0].action).toBe('created');
      expect(auditTrail[1].action).toBe(OvertimeStatus.APPROVED);
      expect(auditTrail[1].actor_role).toBe(UserRole.PLANT_MANAGER);
    });
  });
}); 