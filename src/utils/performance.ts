
/**
 * Utility function to measure component render time
 * @param componentName Name of component to track
 */
export const trackRender = (componentName: string) => {
  try {
    const startMark = `${componentName}_start`;
    const endMark = `${componentName}_end`;
    const measureName = `${componentName}_render`;
    
    // Mark the start of the render
    performance.mark(startMark);
    
    // Return a function to call at end of render
    return () => {
      performance.mark(endMark);
      performance.measure(measureName, startMark, endMark);
      
      // Optional: Log to console in development only
      if (process.env.NODE_ENV === 'development') {
        const measurements = performance.getEntriesByName(measureName);
        if (measurements.length) {
          console.log(`${componentName} rendered in ${measurements[0].duration.toFixed(2)}ms`);
        }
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
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = reject;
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
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      fn(...args);
    }, delay);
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
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}
