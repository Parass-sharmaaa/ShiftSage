
import { User, WorkerType } from "@/types"

// Mock employees data 
export const mockEmployees: User[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', role: 'department_head', department: 'Production', shift: 'Morning', position: 'Operator', workerType: 'local' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'department_head', department: 'Production', shift: 'Evening', position: 'Technician', workerType: 'foreign' },
  { id: '3', name: 'Sam Wilson', email: 'sam@example.com', role: 'department_head', department: 'Logistics', shift: 'Night', position: 'Coordinator', workerType: 'local' },
  { id: '4', name: 'Tom Harris', email: 'tom@example.com', role: 'department_head', department: 'Logistics', shift: 'Morning', position: 'Driver', workerType: 'foreign' },
  { id: '5', name: 'Sarah Kim', email: 'sarah@example.com', role: 'department_head', department: 'Production', shift: 'Morning', position: 'Quality Control', workerType: 'local' },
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
