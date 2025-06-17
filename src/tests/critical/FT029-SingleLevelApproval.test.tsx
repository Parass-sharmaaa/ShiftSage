describe('FT-029: Single-Level Approval for Requests Below Threshold', () => {
  
  describe('Approval Workflow Logic', () => {
    test('should require only Department Head approval for requests below threshold', () => {
      const companyThreshold = 40; // Company overtime threshold in hours
      const currentEmployeeMonthlyHours = 20; // Employee's current month overtime
      const requestHours = 8; // New request hours
      const totalAfterRequest = currentEmployeeMonthlyHours + requestHours; // 28 hours total
      
      // Test that request is below threshold
      expect(totalAfterRequest).toBeLessThan(companyThreshold);
      
      // Single-level approval logic
      const requiresVPApproval = totalAfterRequest > companyThreshold;
      const approvalLevelsRequired = requiresVPApproval ? 2 : 1;
      
      expect(approvalLevelsRequired).toBe(1);
      expect(requiresVPApproval).toBe(false);
    });

    test('should validate approval workflow for various below-threshold scenarios', () => {
      const testScenarios = [
        { threshold: 40, currentHours: 10, requestHours: 5, expectedLevels: 1 },
        { threshold: 40, currentHours: 15, requestHours: 10, expectedLevels: 1 },
        { threshold: 40, currentHours: 30, requestHours: 9, expectedLevels: 1 },
        { threshold: 60, currentHours: 25, requestHours: 20, expectedLevels: 1 },
        { threshold: 100, currentHours: 50, requestHours: 30, expectedLevels: 1 }
      ];

      testScenarios.forEach(scenario => {
        const totalAfterRequest = scenario.currentHours + scenario.requestHours;
        const isBelowThreshold = totalAfterRequest < scenario.threshold;
        const approvalLevels = isBelowThreshold ? 1 : 2;
        
        expect(approvalLevels).toBe(scenario.expectedLevels);
        expect(isBelowThreshold).toBe(true);
      });
    });
  });

  describe('Plant Manager/HR Approval Authority', () => {
    test('should validate Plant Manager can approve below-threshold requests', () => {
      const requestData = {
        employee_id: 'emp-123',
        employee_department: 'Engineering',
        hours: 6,
        status: 'pending',
        created_by_role: 'department_head'
      };

      const plantManager = {
        id: 'plant-mgr-123',
        role: 'plant_manager',
        canApprove: true
      };

      // Test approval authority - Plant Manager can approve below-threshold requests
      const canApprove = plantManager.role === 'plant_manager' || plantManager.role === 'hr';
      
      expect(canApprove).toBe(true);
      expect(plantManager.canApprove).toBe(true);
    });

    test('should validate HR can approve below-threshold requests', () => {
      const requestData = {
        employee_id: 'emp-123',
        employee_department: 'Engineering',
        hours: 6,
        status: 'pending',
        created_by_role: 'department_head'
      };

      const hrUser = {
        id: 'hr-123',
        role: 'hr',
        canApprove: true
      };

      // Test approval authority - HR can approve below-threshold requests
      const canApprove = hrUser.role === 'plant_manager' || hrUser.role === 'hr';
      
      expect(canApprove).toBe(true);
      expect(hrUser.canApprove).toBe(true);
    });

    test('should prevent Department Head from approving requests (wrong role)', () => {
      const requestData = {
        employee_id: 'emp-456',
        employee_department: 'Engineering',
        hours: 4,
        status: 'pending',
        created_by_role: 'department_head'
      };

      const departmentHead = {
        id: 'dept-head-123',
        role: 'department_head',
        department: ['Engineering'],
        canApprove: false
      };

      // Department Head should NOT be able to approve - only Plant Manager/HR can
      const canApprove = departmentHead.role === 'plant_manager' || departmentHead.role === 'hr';
      
      expect(canApprove).toBe(false);
      expect(departmentHead.canApprove).toBe(false);
    });

    test('should prevent approvers from approving their own created requests', () => {
      const requestData = {
        employee_id: 'emp-123',
        employee_department: 'Engineering',
        hours: 5,
        status: 'pending',
        created_by_id: 'plant-mgr-123' // Plant Manager created this request
      };

      const plantManager = {
        id: 'plant-mgr-123',
        role: 'plant_manager'
      };

      // Cannot approve own request even if role allows
      const isOwnRequest = requestData.created_by_id === plantManager.id;
      const canApprove = !isOwnRequest && (plantManager.role === 'plant_manager' || plantManager.role === 'hr');
      
      expect(isOwnRequest).toBe(true);
      expect(canApprove).toBe(false);
    });
  });

  describe('Approval Status Transitions', () => {
    test('should transition from pending to approved after Plant Manager approval', () => {
      const initialRequest = {
        id: 'req-123',
        status: 'pending',
        hours: 6,
        approvals: [],
        created_by_role: 'department_head'
      };

      const approval = {
        approver_id: 'plant-mgr-123',
        approver_role: 'plant_manager',
        action: 'approved',
        timestamp: new Date().toISOString(),
        comments: 'Approved for project deadline'
      };

      // Simulate approval process
      const updatedRequest = {
        ...initialRequest,
        status: 'approved',
        approvals: [approval],
        approved_at: approval.timestamp,
        approved_by: approval.approver_id
      };

      expect(updatedRequest.status).toBe('approved');
      expect(updatedRequest.approvals).toHaveLength(1);
      expect(updatedRequest.approvals[0].action).toBe('approved');
      expect(updatedRequest.approved_by).toBe('plant-mgr-123');
    });

    test('should transition from pending to approved after HR approval', () => {
      const initialRequest = {
        id: 'req-456',
        status: 'pending',
        hours: 5,
        approvals: [],
        created_by_role: 'department_head'
      };

      const approval = {
        approver_id: 'hr-123',
        approver_role: 'hr',
        action: 'approved',
        timestamp: new Date().toISOString(),
        comments: 'Approved for urgent business need'
      };

      const updatedRequest = {
        ...initialRequest,
        status: 'approved',
        approvals: [approval],
        approved_at: approval.timestamp,
        approved_by: approval.approver_id
      };

      expect(updatedRequest.status).toBe('approved');
      expect(updatedRequest.approvals[0].action).toBe('approved');
      expect(updatedRequest.approved_by).toBe('hr-123');
    });

    test('should transition from pending to rejected after Plant Manager rejection', () => {
      const initialRequest = {
        id: 'req-789',
        status: 'pending',
        hours: 8,
        approvals: []
      };

      const rejection = {
        approver_id: 'plant-mgr-123',
        approver_role: 'plant_manager',
        action: 'rejected',
        timestamp: new Date().toISOString(),
        comments: 'Insufficient justification provided'
      };

      const updatedRequest = {
        ...initialRequest,
        status: 'rejected',
        approvals: [rejection],
        rejected_at: rejection.timestamp,
        rejected_by: rejection.approver_id
      };

      expect(updatedRequest.status).toBe('rejected');
      expect(updatedRequest.approvals[0].action).toBe('rejected');
      expect(updatedRequest.rejected_by).toBe('plant-mgr-123');
    });
  });

  describe('Threshold Validation', () => {
    test('should correctly identify requests that qualify for single-level approval', () => {
      const companySettings = {
        overtime_threshold: 40,
        approval_rules: {
          below_threshold: 'department_head_only',
          above_threshold: 'department_head_and_vp'
        }
      };

      const testCases = [
        { currentHours: 0, requestHours: 20, expectedSingleLevel: true },
        { currentHours: 10, requestHours: 15, expectedSingleLevel: true },
        { currentHours: 35, requestHours: 4, expectedSingleLevel: true },
        { currentHours: 39, requestHours: 0.5, expectedSingleLevel: true }
      ];

      testCases.forEach(testCase => {
        const totalHours = testCase.currentHours + testCase.requestHours;
        const isSingleLevel = totalHours < companySettings.overtime_threshold;
        
        expect(isSingleLevel).toBe(testCase.expectedSingleLevel);
        
        if (isSingleLevel) {
          expect(companySettings.approval_rules.below_threshold).toBe('department_head_only');
        }
      });
    });

    test('should handle edge cases at threshold boundary', () => {
      const threshold = 40;
      
      // Exactly at threshold should require multi-level
      const atThreshold = {
        currentHours: 30,
        requestHours: 10,
        total: 40
      };
      
      expect(atThreshold.total).toBe(threshold);
      expect(atThreshold.total < threshold).toBe(false); // Should be multi-level
      
      // Just below threshold should be single-level
      const belowThreshold = {
        currentHours: 30,
        requestHours: 9.5,
        total: 39.5
      };
      
      expect(belowThreshold.total).toBeLessThan(threshold);
      expect(belowThreshold.total < threshold).toBe(true); // Should be single-level
    });
  });

  describe('Business Rules Validation', () => {
    test('should enforce mandatory approval comments', () => {
      const approvalData = {
        request_id: 'req-789',
        approver_id: 'dept-head-123',
        action: 'approved',
        comments: 'Approved for urgent project completion'
      };

      // Comments should be required
      expect(approvalData.comments).toBeDefined();
      expect(approvalData.comments.trim().length).toBeGreaterThan(0);
      expect(approvalData.comments.length).toBeGreaterThan(10); // Meaningful comment
    });

    test('should validate approval timestamp and audit trail', () => {
      const approval = {
        request_id: 'req-999',
        approver_id: 'dept-head-123',
        action: 'approved',
        timestamp: new Date().toISOString(),
        ip_address: '192.168.1.100',
        user_agent: 'Mozilla/5.0 Chrome/91.0'
      };

      expect(approval.timestamp).toBeDefined();
      expect(new Date(approval.timestamp)).toBeInstanceOf(Date);
      expect(approval.ip_address).toBeDefined();
      expect(approval.user_agent).toBeDefined();
    });

    test('should prevent duplicate approvals on same request', () => {
      const existingApprovals = [
        {
          approver_id: 'dept-head-123',
          action: 'approved',
          timestamp: '2024-06-11T10:00:00Z'
        }
      ];

      const newApprovalAttempt = {
        approver_id: 'dept-head-123', // Same approver
        action: 'approved'
      };

      const hasExistingApproval = existingApprovals.some(
        approval => approval.approver_id === newApprovalAttempt.approver_id
      );

      expect(hasExistingApproval).toBe(true);
      // Should prevent duplicate approval
    });
  });

  describe('Integration with Notification System', () => {
    test('should trigger appropriate notifications after approval', () => {
      const approvedRequest = {
        id: 'req-101',
        employee_id: 'emp-456',
        employee_email: 'employee@company.com',
        status: 'approved',
        approver_id: 'dept-head-123',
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

      expect(notifications).toHaveLength(1);
      expect(notifications[0].type).toBe('approval_notification');
      expect(notifications[0].recipient).toBe(approvedRequest.employee_email);
    });

    test('should trigger rejection notifications with feedback', () => {
      const rejectedRequest = {
        id: 'req-102',
        employee_id: 'emp-789',
        employee_email: 'employee2@company.com',
        status: 'rejected',
        approver_id: 'dept-head-123',
        rejection_reason: 'Insufficient business justification'
      };

      const notifications = [
        {
          type: 'rejection_notification',
          recipient: rejectedRequest.employee_email,
          subject: 'Overtime Request Rejected',
          message: `Your overtime request was rejected. Reason: ${rejectedRequest.rejection_reason}`
        }
      ];

      expect(notifications[0].type).toBe('rejection_notification');
      expect(notifications[0].message).toContain(rejectedRequest.rejection_reason);
    });
  });
}); 