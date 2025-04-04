
import { User, WorkerType } from "@/types"

// Mock employees data 
export const mockEmployees: User[] = [
  { id: '1', name: 'John Doe', firstName: 'John', lastName: 'Doe', email: 'john@example.com', role: 'department_head', department: 'Production', shift: 'Morning', position: 'Operator', workerType: 'local', isActive: true },
  { id: '2', name: 'Jane Smith', firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com', role: 'department_head', department: 'Production', shift: 'Evening', position: 'Technician', workerType: 'foreign', isActive: true },
  { id: '3', name: 'Sam Wilson', firstName: 'Sam', lastName: 'Wilson', email: 'sam@example.com', role: 'department_head', department: 'Logistics', shift: 'Night', position: 'Coordinator', workerType: 'local', isActive: true },
  { id: '4', name: 'Tom Harris', firstName: 'Tom', lastName: 'Harris', email: 'tom@example.com', role: 'department_head', department: 'Logistics', shift: 'Morning', position: 'Driver', workerType: 'foreign', isActive: true },
  { id: '5', name: 'Sarah Kim', firstName: 'Sarah', lastName: 'Kim', email: 'sarah@example.com', role: 'department_head', department: 'Production', shift: 'Morning', position: 'Quality Control', workerType: 'local', isActive: true },
  { id: '6', name: 'Mike Johnson', firstName: 'Mike', lastName: 'Johnson', email: 'mike@example.com', role: 'employee', department: 'Production', shift: 'Morning', position: 'Assembler', workerType: 'local', isActive: true, overtimeHours: 110 },
  { id: '7', name: 'Emma Davis', firstName: 'Emma', lastName: 'Davis', email: 'emma@example.com', role: 'employee', department: 'Production', shift: 'Evening', position: 'Packager', workerType: 'foreign', isActive: true, overtimeHours: 107 },
  { id: '8', name: 'David Lee', firstName: 'David', lastName: 'Lee', email: 'david@example.com', role: 'employee', department: 'Logistics', shift: 'Night', position: 'Forklift Operator', workerType: 'local', isActive: true },
  { id: '9', name: 'Linda Brown', firstName: 'Linda', lastName: 'Brown', email: 'linda@example.com', role: 'employee', department: 'Customer Service', shift: 'Morning', position: 'Representative', workerType: 'local', isActive: true, overtimeHours: 102 },
  { id: '10', name: 'James Wilson', firstName: 'James', lastName: 'Wilson', email: 'james@example.com', role: 'employee', department: 'Human Resources', shift: 'Morning', position: 'Assistant', workerType: 'local', isActive: true }
]

/**
 * Filter employees by department
 * @param employees - Array of employee users
 * @param departmentId - Department identifier
 * @returns Filtered array of employees belonging to the specified department
 */
export const getDepartmentEmployees = (employees: User[], departmentId: string): User[] => {
  return employees.filter(emp => emp.department === departmentId)
}

/**
 * Get all employees 
 * @param employees - Array of employee users
 * @returns Array of all employees
 */
export const getAllEmployees = (employees: User[]): User[] => {
  return employees
}

/**
 * Upload and process worker type metadata
 * @param file - File containing worker type data
 * @returns Promise with processing result
 */
export const uploadWorkerTypeMetadata = async (file: File): Promise<{
  success: boolean, 
  message: string, 
  updatedCount?: number
}> => {
  // Placeholder implementation - would connect to backend in production
  return {
    success: true,
    message: `Successfully processed worker type metadata`,
    updatedCount: 0
  }
}
