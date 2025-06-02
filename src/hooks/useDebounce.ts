import { useState, useEffect, useRef } from 'react';

/**
 * A hook for debouncing a fast-changing value.
 * 
 * @param value The value to debounce
 * @param delay The delay in milliseconds (default: 500ms)
 * @returns The debounced value
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const previousValueRef = useRef<T>(value);
  
  useEffect(() => {
    // Only set a new timeout if the value has changed
    if (value !== previousValueRef.current) {
      previousValueRef.current = value;
      
      // Set debouncedValue to value after the specified delay
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);
      
      // Cancel the timeout if value changes (or if the component unmounts)
      // This ensures the debouncedValue is always synced with the latest value
      // after the specified delay
      return () => {
        clearTimeout(handler);
      };
    }
  }, [value, delay]);
  
  return debouncedValue;
} 