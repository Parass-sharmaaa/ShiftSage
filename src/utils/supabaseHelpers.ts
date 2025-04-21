import { TableSchemas } from '../../tableSchemas';

/**
 * Gets the correct column name for a table to prevent errors
 * @param tableName The table name in the database
 * @param columnAlias The column name or alias you're trying to use
 * @returns The correct column name if it exists, or the original if not found
 */
export const getValidColumnName = (tableName: keyof typeof TableSchemas, columnAlias: string): string => {
  // If the table doesn't exist in our schema, return the original
  if (!TableSchemas[tableName]) {
    return columnAlias;
  }

  // Direct match to an actual column name
  if (columnAlias in TableSchemas[tableName]) {
    return columnAlias;
  }

  // Handle common cases for employee names
  if (tableName === 'employees' && columnAlias === 'name') {
    // For sorting/ordering, we'll default to first_name
    return 'first_name';
  }

  // Log a warning for debugging
  return columnAlias;
};

/**
 * Formats an employee's name from firstName and lastName fields or first_name/last_name
 * @param employee The employee object from the database or UI
 * @returns A formatted full name
 */
export const formatEmployeeName = (employee: unknown): string => {
  if (typeof employee === 'object' && employee !== null) {
    const e = employee as {
      name?: string;
      firstName?: string;
      lastName?: string;
      first_name?: string;
      last_name?: string;
    };
    if (e.name) return e.name;
    if (e.firstName && e.lastName) return `${e.firstName} ${e.lastName}`;
    if (e.firstName) return e.firstName;
    if (e.lastName) return e.lastName;
    if (e.first_name && e.last_name) return `${e.first_name} ${e.last_name}`;
    if (e.first_name) return e.first_name;
    if (e.last_name) return e.last_name;
  }
  return '';
}; 