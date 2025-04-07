
/**
 * Utility for managing and suppressing browser feature warnings
 */

/**
 * Suppress common browser feature detection warnings
 * This prevents console logging of warnings for features like ambient-light-sensor, battery, etc.
 */
export const suppressFeatureWarnings = (): void => {
  // Create a custom console.error to filter out certain browser feature warnings
  const originalConsoleError = console.error;
  
  // Replace the console.error function with one that filters warnings
  console.error = function(...args: any[]) {
    // Check if this is a feature warning we want to suppress
    if (args.length > 0 && typeof args[0] === 'string') {
      const errorMessage = args[0];
      
      // Filter out specific feature warnings
      if (
        errorMessage.includes('Unrecognized feature: \'ambient-light-sensor\'') ||
        errorMessage.includes('Unrecognized feature: \'battery\'') ||
        errorMessage.includes('The resource <URL> was preloaded using link preload')
      ) {
        // Silently ignore these warnings
        return;
      }
    }
    
    // Pass through all other errors to the original console.error
    originalConsoleError.apply(console, args);
  };
};

/**
 * Initialize browser feature handling
 * Should be called early in the application lifecycle
 */
export const initBrowserFeatures = (): void => {
  if (typeof window !== 'undefined') {
    suppressFeatureWarnings();
  }
};
