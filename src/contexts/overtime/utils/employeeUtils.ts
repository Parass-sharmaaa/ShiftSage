
import { User, WorkerType } from "@/types"

// Mock employees data 
export const mockEmployees: User[] = [
  { id: '1', name: 'John Doe', firstName: 'John', lastName: 'Doe', email: 'john@example.com', role: 'department_head', department: 'Production', shift: 'Morning', position: 'Operator', workerType: 'local', isActive: true },
  { id: '2', name: 'Jane Smith', firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com', role: 'department_head', department: 'Production', shift: 'Evening', position: 'Technician', workerType: 'foreign', isActive: true },
  { id: '3', name: 'Sam Wilson', firstName: 'Sam', lastName: 'Wilson', email: 'sam@example.com', role: 'department_head', department: 'Logistics', shift: 'Night', position: 'Coordinator', workerType: 'local', isActive: true },
  { id: '4', name: 'Tom Harris', firstName: 'Tom', lastName: 'Harris', email: 'tom@example.com', role: 'department_head', department: 'Logistics', shift: 'Morning', position: 'Driver', workerType: 'foreign', isActive: true },
  { id: '5', name: 'Sarah Kim', firstName: 'Sarah', lastName: 'Kim', email: 'sarah@example.com', role: 'department_head', department: 'Production', shift: 'Morning', position: 'Quality Control', workerType: 'local', isActive: true },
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
