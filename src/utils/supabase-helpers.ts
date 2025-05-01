import { supabase } from '@/integrations/supabase/client';
import logger from '@/lib/logger';

/**
 * A utility to throttle Supabase API calls and prevent excessive requests
 */
const lastRequestTime: { [key: string]: number } = {};
const MIN_REQUEST_INTERVAL = 500; // Reduced to 500ms (was 2000ms)
const pendingRequests: { [key: string]: Promise<unknown> } = {};
const MAX_CONCURRENT_REQUESTS = 5; // Limit concurrent requests
let activeRequests = 0;

/**
 * Throttled Supabase API call wrapper to prevent excessive requests
 * @param requestKey A unique key to identify this type of request
 * @param requestFn The actual Supabase request function to execute
 * @returns The result of the Supabase request
 */
export async function throttledSupabaseRequest<T>(
  requestKey: string,
  requestFn: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const lastTime = lastRequestTime[requestKey] || 0;
  const timeSinceLastRequest = now - lastTime;

  // If we already have a pending request for this key, return that instead of making a new one
  if (pendingRequests[requestKey]) {
    logger.debug(`Using existing pending request for ${requestKey}`);
    return pendingRequests[requestKey] as Promise<T>;
  }

  // Wait if we have too many active requests
  while (activeRequests >= MAX_CONCURRENT_REQUESTS) {
    logger.debug(`Too many concurrent requests (${activeRequests}), waiting...`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // If we're making requests too quickly, delay this one but don't skip it
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    const delay = MIN_REQUEST_INTERVAL - timeSinceLastRequest;
    logger.debug(`Throttling request ${requestKey} for ${delay}ms`);
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  // Update the last request time
  lastRequestTime[requestKey] = Date.now();
  activeRequests++;

  // Execute the request and store it in pendingRequests
  try {
    pendingRequests[requestKey] = requestFn();
    const result = await pendingRequests[requestKey] as T;
    return result;
  } catch (error) {
    logger.error(`Error in throttled request ${requestKey}:`, error);
    throw error;
  } finally {
    // Clean up the pending request
    delete pendingRequests[requestKey];
    activeRequests--;
  }
}

/**
 * A throttled version of supabase.from().select()
 */
export async function throttledSelect<T>(
  table: string,
  query: string,
  options?: Record<string, unknown>
): Promise<{ data: T[] | null; error: unknown }> {
  const requestKey = `select:${table}:${query}:${JSON.stringify(options)}`;
  return throttledSupabaseRequest(requestKey, async () => {
    // Add await to ensure we return a Promise with the proper structure
    return await supabase.from(table).select(query, options);
  });
}

/**
 * Safely handle Supabase authentication errors
 */
export async function safeAuthRequest<T>(
  requestFn: () => Promise<T>,
  errorMessage: string = 'Authentication error'
): Promise<T> {
  try {
    return await requestFn();
  } catch (error) {
    logger.error(`${errorMessage}:`, error);
    
    // Define a type guard for error objects
    const isAuthError = (err: unknown): err is { 
      status?: number; 
      code?: string; 
      message?: string 
    } => {
      return typeof err === 'object' && err !== null;
    };
    
    // Check if this is an authentication error
    if (
      isAuthError(error) && (
        error.status === 401 ||
        error.code === 'PGRST301' ||
        (typeof error.message === 'string' && 
         (error.message.includes('auth') || 
          error.message.includes('JWT') ||
          error.message.includes('token') ||
          error.message.includes('session')))
      )
    ) {
      // Force refresh the session
      try {
        await supabase.auth.refreshSession();
      } catch (refreshError) {
        logger.error('Failed to refresh session:', refreshError);
      }
    }
    
    throw error;
  }
}

/**
 * Get a valid column name for a table
 */
export function getValidColumnName(table: string, column: string): string {
  return column; // This is a placeholder - implement proper column validation if needed
}

/**
 * Format an employee name from first and last name
 */
export function formatEmployeeName(employee: { first_name?: string; last_name?: string }): string {
  const firstName = employee.first_name || '';
  const lastName = employee.last_name || '';
  return `${firstName} ${lastName}`.trim();
}
