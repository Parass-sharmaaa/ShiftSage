
/**
 * Utility function to measure component render time
 * @param componentName Name of component to track
 */
export const trackRender = (componentName: string) => {
  try {
    const startMark = `${componentName}_start`;
    const endMark = `${componentName}_end`;
    const measureName = `${componentName}_render`;
    
    console.log(`Starting render measurement for ${componentName}`);
    
    // Mark the start of the render
    performance.mark(startMark);
    
    // Return a function to call at end of render
    return () => {
      try {
        performance.mark(endMark);
        performance.measure(measureName, startMark, endMark);
        
        // Optional: Log to console in development only
        if (process.env.NODE_ENV === 'development') {
          const measurements = performance.getEntriesByName(measureName);
          if (measurements.length) {
            console.log(`${componentName} rendered in ${measurements[0].duration.toFixed(2)}ms`);
          }
        }
      } catch (measureError) {
        console.error(`Error measuring ${componentName} performance:`, measureError);
      }
    };
  } catch (e) {
    console.error('Performance tracking error:', e);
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
      console.log(`Preloading image: ${src}`);
      const img = new Image();
      img.src = src;
      img.onload = () => {
        console.log(`Image preloaded successfully: ${src}`);
        resolve(img);
      };
      img.onerror = (error) => {
        console.error(`Failed to preload image: ${src}`, error);
        reject(error);
      };
    } catch (error) {
      console.error(`Error setting up image preload for: ${src}`, error);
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
          console.error('Error in debounced function:', fnError);
        }
      }, delay);
    } catch (error) {
      console.error('Error in debounce setup:', error);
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
          console.error('Error in throttled function:', fnError);
        }
        inThrottle = true;
        setTimeout(() => {
          inThrottle = false;
        }, limit);
      }
    } catch (error) {
      console.error('Error in throttle setup:', error);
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
    const logEntry = {
      timestamp,
      component,
      message: message || "An error occurred",
      error: errorMessage,
      stack: error instanceof Error ? error.stack : undefined
    };
    
    console.error(`[${timestamp}] [${component}] Error:`, logEntry);
  } catch (logError) {
    console.error('Failed to log error:', logError);
  }
}
