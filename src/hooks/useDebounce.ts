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
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => {
    // Only set a new timeout if the value has changed
    if (value !== previousValueRef.current) {
      previousValueRef.current = value;
      
      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Set debouncedValue to value after the specified delay
      timeoutRef.current = setTimeout(() => {
        setDebouncedValue(value);
        timeoutRef.current = null;
      }, delay);
    }
    
    // Cleanup function to clear timeout when component unmounts
    // or when value/delay changes
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [value, delay]);
  
  return debouncedValue;
} 