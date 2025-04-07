
/**
 * Secure logging utility functions
 * Used to prevent leaking sensitive data in logs
 */

/**
 * Safely log non-sensitive data
 * @param message Message to log
 * @param data Additional data to log (will be sanitized)
 */
export const safeLog = (message: string, data?: any): void => {
  if (process.env.NODE_ENV !== 'production') {
    if (!data) {
      console.log(`[ShiftSage] ${message}`);
      return;
    }
    
    // Sanitize the data before logging
    const sanitizedData = sanitizeData(data);
    console.log(`[ShiftSage] ${message}`, sanitizedData);
  }
};

/**
 * Log an error safely without exposing sensitive data
 * @param component Component name
 * @param error Error object
 * @param message Optional context message
 */
export const safeErrorLog = (component: string, error: unknown, message?: string): void => {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const timestamp = new Date().toISOString();
  
  console.error(`[${timestamp}] [${component}] ${message || 'Error occurred'}: ${errorMessage}`);
};

/**
 * Sanitize data to prevent logging sensitive information
 * @param data Data to sanitize
 * @returns Sanitized copy of data
 */
const sanitizeData = (data: any): any => {
  if (!data) return data;
  
  // Handle different data types
  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item));
  }
  
  if (typeof data === 'object' && data !== null) {
    const sanitized: Record<string, any> = {};
    
    for (const [key, value] of Object.entries(data)) {
      // Skip sensitive fields
      if (isSensitiveField(key)) {
        sanitized[key] = maskSensitiveValue(key);
        continue;
      }
      
      // Recursively sanitize nested objects
      sanitized[key] = sanitizeData(value);
    }
    
    return sanitized;
  }
  
  return data;
};

/**
 * Check if a field name is potentially sensitive
 * @param fieldName Field name to check
 * @returns True if sensitive, false otherwise
 */
const isSensitiveField = (fieldName: string): boolean => {
  const sensitiveFields = [
    'password', 'token', 'secret', 'key', 'auth', 'credential', 'jwt',
    'session', 'email', 'phone', 'address', 'ssn', 'social', 'birth', 'dob',
    'license', 'account', 'card', 'credit', 'debit', 'routing', 'cvv', 'pin'
  ];
  
  const lowerField = fieldName.toLowerCase();
  return sensitiveFields.some(field => lowerField.includes(field));
};

/**
 * Mask sensitive values with asterisks or appropriate replacement
 * @param fieldName Field name to create masked value for
 * @returns Masked representation
 */
const maskSensitiveValue = (fieldName: string): string => {
  const lowerField = fieldName.toLowerCase();
  
  if (lowerField.includes('email')) {
    return '[EMAIL REDACTED]';
  }
  
  if (lowerField.includes('token') || lowerField.includes('key')) {
    return '[TOKEN REDACTED]';
  }
  
  if (lowerField.includes('password')) {
    return '[PASSWORD REDACTED]';
  }
  
  return '[REDACTED]';
};
