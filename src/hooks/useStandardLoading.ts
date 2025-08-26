import { useState, useCallback } from 'react';

/**
 * Standardized loading state management hook
 * Replaces various custom loading implementations across the codebase
 */
export interface LoadingState {
  isLoading: boolean;
  startLoading: () => void;
  stopLoading: () => void;
  withLoading: <T>(asyncFn: () => Promise<T>) => Promise<T>;
}

export function useStandardLoading(initialState = false): LoadingState {
  const [isLoading, setIsLoading] = useState(initialState);

  const startLoading = useCallback(() => {
    setIsLoading(true);
  }, []);

  const stopLoading = useCallback(() => {
    setIsLoading(false);
  }, []);

  // Wrapper function that automatically manages loading state for async operations
  const withLoading = useCallback(async <T>(asyncFn: () => Promise<T>): Promise<T> => {
    try {
      setIsLoading(true);
      const result = await asyncFn();
      return result;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    startLoading,
    stopLoading,
    withLoading
  };
}

// Legacy compatibility hook - matches the interface from AddEmployeeDialog
export const useSimpleLoading = (initialState = false) => {
  const { isLoading, startLoading, stopLoading } = useStandardLoading(initialState);
  
  return {
    isLoading,
    startLoading,
    stopLoading
  };
};
