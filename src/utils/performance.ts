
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
      } catch (measureError) {
        console.error('Performance measurement error');
      }
    };
  } catch (e) {
    console.error('Performance tracking error');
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
        console.error('Failed to preload image');
        reject(error);
      };
    } catch (error) {
      console.error('Error setting up image preload');
      reject(error);
    }
  });
};

/**
 * Debounce function to limit how often a function is called
 * @param fn Function to debounce
 * @param delay Delay in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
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
        } catch (fnError) {
          console.error('Error in debounced function');
        }
      }, delay);
    } catch (error) {
      console.error('Error in debounce setup');
    }
  };
}

/**
 * Throttle function to limit the rate at which a function is called
 * @param fn Function to throttle
 * @param limit Time limit in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T, 
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return function(...args: Parameters<T>) {
    try {
      if (!inThrottle) {
        try {
          fn(...args);
        } catch (fnError) {
          console.error('Error in throttled function');
        }
        inThrottle = true;
        setTimeout(() => {
          inThrottle = false;
        }, limit);
      }
    } catch (error) {
      console.error('Error in throttle setup');
    }
  };
}

/**
 * Error logging utility
 * @param component Component name
 * @param error Error object
 * @param message Optional additional message
 */
export function logError(component: string, error: unknown, message?: string): void {
  try {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const timestamp = new Date().toISOString();
    
    // Log errors without sensitive details
    console.error(`[${timestamp}] [${component}] Error: ${message || "An error occurred"}`);
  } catch (logError) {
    console.error('Failed to log error');
  }
}
