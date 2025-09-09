/**
 * Utility functions for handling residency-related logic
 */

/**
 * Check if a residency value indicates the person is a resident
 * Handles various formats that might come from the database
 * @param residency - The residency value to check
 * @returns true if the person is a resident, false otherwise
 */
export function isResident(residency: string | null | undefined): boolean {
  if (!residency) return false;
  
  // Normalize the residency value for comparison
  const normalizedResidency = residency.trim().toLowerCase();
  
  // Check against all possible resident values
  const residentValues = ['resident', 'residence'];
  
  return residentValues.includes(normalizedResidency);
}

/**
 * Get a normalized residency display value
 * @param residency - The raw residency value from database
 * @returns A consistent display value for residency
 */
export function getResidencyDisplayValue(residency: string | null | undefined): string {
  if (!residency) return 'Unknown';
  
  // Normalize and return a consistent display value
  const normalizedResidency = residency.trim().toLowerCase();
  
  if (normalizedResidency === 'resident' || normalizedResidency === 'residence') {
    return 'Resident';
  }
  
  // For any other values, capitalize the first letter
  return residency.charAt(0).toUpperCase() + residency.slice(1).toLowerCase();
}
