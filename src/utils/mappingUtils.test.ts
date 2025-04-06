
import { mapDbOvertimeToAppRequest, mapDbShiftToAppShift, mapDbRoleToUserRole } from "./mappingUtils";
import { EmployeeOvertimeHour, ShiftMapping } from "@/types/supabase";
import { UserRole } from "@/types";

describe("mappingUtils", () => {
  describe("mapDbOvertimeToAppRequest", () => {
    it("should map database overtime record to app overtime request model", () => {
      // Arrange
      const dbOvertime: EmployeeOvertimeHour = {
        id: "123",
        employee_id: "emp-456",
        hours: 8,
        date: "2025-05-01",
        reason: "Urgent production",
        created_at: "2025-04-01T12:00:00Z",
        updated_at: "2025-04-01T13:00:00Z"
      };

      // Act
      const result = mapDbOvertimeToAppRequest(dbOvertime);

      // Assert
      expect(result).toEqual({
        id: "123",
        employeeId: "emp-456",
        employeeName: "Employee",
        department: "",
        date: "2025-05-01",
        hours: 8,
        startTime: "",
        endTime: "",
        justification: "Urgent production",
        status: "approved",
        submittedAt: "2025-04-01T12:00:00Z",
        updatedAt: "2025-04-01T13:00:00Z"
      });
    });

    it("should handle empty reason", () => {
      // Arrange
      const dbOvertime: EmployeeOvertimeHour = {
        id: "123",
        employee_id: "emp-456",
        hours: 8,
        date: "2025-05-01",
        reason: null,
        created_at: "2025-04-01T12:00:00Z",
        updated_at: "2025-04-01T13:00:00Z"
      };

      // Act
      const result = mapDbOvertimeToAppRequest(dbOvertime);

      // Assert
      expect(result.justification).toBe("");
    });
  });

  describe("mapDbShiftToAppShift", () => {
    it("should map database shift to app shift model", () => {
      // Arrange
      const dbShift = {
        id: "shift-123",
        name: "Morning Shift",
        start_time: "08:00",
        end_time: "16:00"
      };

      // Act
      const result = mapDbShiftToAppShift(dbShift);

      // Assert
      expect(result).toEqual({
        id: "shift-123",
        name: "Morning Shift",
        startTime: "08:00",
        endTime: "16:00"
      });
    });
  });

  describe("mapDbRoleToUserRole", () => {
    it("should map admin to super_admin", () => {
      expect(mapDbRoleToUserRole("admin")).toBe("super_admin");
    });

    it("should map administrator to super_admin", () => {
      expect(mapDbRoleToUserRole("administrator")).toBe("super_admin");
    });

    it("should map employee role correctly", () => {
      expect(mapDbRoleToUserRole("employee")).toBe("employee");
    });

    it("should map manager to department_head", () => {
      expect(mapDbRoleToUserRole("manager")).toBe("department_head");
    });

    it("should map department_head correctly", () => {
      expect(mapDbRoleToUserRole("department_head")).toBe("department_head");
    });

    it("should map plant_manager correctly", () => {
      expect(mapDbRoleToUserRole("plant_manager")).toBe("plant_manager");
    });

    it("should map hr correctly", () => {
      expect(mapDbRoleToUserRole("hr")).toBe("hr");
    });

    it("should map super_admin correctly", () => {
      expect(mapDbRoleToUserRole("super_admin")).toBe("super_admin");
    });

    it("should map app_owner correctly", () => {
      expect(mapDbRoleToUserRole("app_owner")).toBe("app_owner");
    });

    it("should default to employee for unknown roles", () => {
      expect(mapDbRoleToUserRole("unknown")).toBe("employee");
    });
  });
});
