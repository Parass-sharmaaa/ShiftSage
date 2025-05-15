import { User } from "@/types"
import { supabase } from "@/integrations/supabase/client"
import logger from '@/lib/logger';

/**
 * Filter employees by department
 * @param employees - Array of employee users
 * @param departmentId - Department identifier
 * @returns Filtered array of employees belonging to the specified department
 */
export const getDepartmentEmployees = (employees: User[], departmentId: string): User[] => {
  const departmentArr = Array.isArray(departmentId) ? departmentId : [departmentId];
  return employees.filter(emp => {
    const empDepartments = Array.isArray(emp.department) ? emp.department : [emp.department];
    return empDepartments.some(dep => departmentArr.includes(dep));
  });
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
  try {
    // Process the file contents
    const reader = new FileReader();
    
    // Create a promise that resolves when the file is read
    const fileData = await new Promise<string>((resolve, reject) => {
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
    
    // Parse CSV or other format
    const rows = fileData.split('\n').filter(row => row.trim());
    const workerTypes = rows.map(row => {
      const [name, description] = row.split(',').map(col => col.trim());
      return { name, description };
    }).filter(wt => wt.name); // Filter out invalid rows
    
    // Insert into database
    const { data, error } = await supabase
      .from('worker_types')
      .insert(workerTypes)
      .select();
      
    if (error) throw error;
    
    return {
      success: true,
      message: `Successfully processed ${data.length} worker types`,
      updatedCount: data.length
    }
  } catch (error) {
    logger.error('Error uploading worker type metadata:', error);
    return {
      success: false,
      message: `Error processing worker type metadata: ${error}`,
      updatedCount: 0
    }
  }
}
