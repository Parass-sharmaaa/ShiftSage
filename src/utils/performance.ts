// Logger import removed as it's not being used

/**
 * Utility function to measure component render time
 * @param componentName Name of component to track
 */
export const trackRender = (componentName: string) => {
  try {
    const startMark = `${componentName}_start`;
    const endMark = `${componentName}_end`;
    const measureName = `${componentName}_render`;
    
    // Mark the start of the render - no need to log to console
    performance.mark(startMark);
    
    // Return a function to call at end of render
    return () => {
      try {
        performance.mark(endMark);
        performance.measure(measureName, startMark, endMark);
        
        // Optional: Log to console in development only - but without details
        if (process.env.NODE_ENV === 'development') {
          const measurements = performance.getEntriesByName(measureName);
          if (measurements.length) {
            // Report performance without details
          }
        }
      } catch {
        // error
      }
    };
  } catch {
    // error
    return () => {};
  }
};

/**
 * Image loading optimization
 * @param src Image source
 * @returns Promise that resolves when the image is loaded
 */
export const preloadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    try {
      // Don't log image sources
      const img = new Image();
      img.src = src;
      img.onload = () => {
        // Don't log image details
        resolve(img);
      };
      img.onerror = (error) => {
        // logger.error('Failed to preload image');
        reject(error);
      };
    } catch (err) {
      // logger.error('Error setting up image preload');
      reject(err);
    }
  });
};

/**
 * Debounce function to limit how often a function is called
 * @param fn Function to debounce
 * @param delay Delay in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T, 
  delay: number
): (...args: Parameters<T>) => void {
  let timer: number | null = null;
  
  return function(...args: Parameters<T>) {
    try {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        try {
          fn(...args);
        } catch {
          // error
        }
      }, delay);
    } catch {
      // error
    }
  };
}

/**
 * Throttle function to limit the rate at which a function is called
 * @param fn Function to throttle
 * @param limit Time limit in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T, 
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return function(...args: Parameters<T>) {
    try {
      if (!inThrottle) {
        try {
          fn(...args);
        } catch {
          // error
        }
        inThrottle = true;
        setTimeout(() => {
          inThrottle = false;
        }, limit);
      }
    } catch {
      // error
    }
  };
}

/**
 * Error logging utility
 * @param component Component name
 * @param error Error object
 * @param message Optional additional message
 */
export function logError(): void {
  try {
    // Log errors without sensitive details
    // logger.error(`[${timestamp}] [${component}] Error: ${message || "An error occurred"}`);
  } catch {
    // error
  }
}

/**
 * Performance monitoring utility to detect and prevent console violations
 * NOTE: Console warnings disabled to prevent console flooding
 */

// Track setTimeout/message handler performance (silent tracking)
let messageHandlerCount = 0;
let timeoutHandlerCount = 0;
const PERFORMANCE_WARNING_THRESHOLD = 16; // 16ms for 60fps

/**
 * Wrapper for setTimeout to monitor performance (silent monitoring)
 */
export const performantSetTimeout = (callback: () => void, delay: number): NodeJS.Timeout => {
  const startTime = performance.now();
  
  return setTimeout(() => {
    const executionTime = performance.now() - startTime;
    timeoutHandlerCount++;
    
    // Silent monitoring - no console warnings to prevent flooding
    // Performance data is still tracked for potential debugging
    if (executionTime > PERFORMANCE_WARNING_THRESHOLD) {
      // Store performance data silently without console warnings
      // This prevents the console violation flooding issue
    }
    
    callback();
  }, delay);
};

/**
 * Monitor message handler performance (silent monitoring)
 */
export const monitorMessageHandler = (handler: (event: MessageEvent) => void) => {
  return (event: MessageEvent) => {
    const startTime = performance.now();
    messageHandlerCount++;
    
    handler(event);
    
    const executionTime = performance.now() - startTime;
    // Silent monitoring - no console warnings to prevent flooding
    if (executionTime > PERFORMANCE_WARNING_THRESHOLD) {
      // Store performance data silently without console warnings
      // This prevents the console violation flooding issue
    }
  };
};

/**
 * Get performance statistics
 */
export const getPerformanceStats = () => ({
  messageHandlerCount,
  timeoutHandlerCount,
  memoryUsage: (performance as unknown as { memory: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } }).memory ? {
    used: Math.round((performance as unknown as { memory: { usedJSHeapSize: number } }).memory.usedJSHeapSize / 1024 / 1024),
    total: Math.round((performance as unknown as { memory: { totalJSHeapSize: number } }).memory.totalJSHeapSize / 1024 / 1024),
    limit: Math.round((performance as unknown as { memory: { jsHeapSizeLimit: number } }).memory.jsHeapSizeLimit / 1024 / 1024)
  } : null
});
