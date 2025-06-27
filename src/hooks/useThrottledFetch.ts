import { useState, useEffect, useRef, useCallback } from 'react';
import logger from '@/lib/logger';

interface ThrottledFetchOptions {
  interval?: number; // Minimum time between fetches in ms (default: 5000ms)
  initialFetch?: boolean; // Whether to fetch on mount (default: true)
  key?: string; // Unique key for this fetch (for logging)
  enabled?: boolean; // Whether fetching is enabled (default: true)
}

/**
 * A hook that throttles API fetch calls to prevent excessive requests
 * @param fetchFn The function that performs the actual data fetching
 * @param deps Dependencies that should trigger a refetch when changed
 * @param options Configuration options
 */
export function useThrottledFetch<T>(
  fetchFn: () => Promise<T>,
  deps: React.DependencyList = [],
  options: ThrottledFetchOptions = {}
) {
  const {
    interval = 5000,
    initialFetch = true,
    key = 'default',
    enabled = true
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(initialFetch);
  const [error, setError] = useState<Error | null>(null);
  
  // Track the last fetch time to enforce throttling
  const lastFetchTime = useRef<number>(0);
  // Track if a fetch is in progress to prevent concurrent fetches
  const fetchInProgress = useRef<boolean>(false);
  // Track if the component is mounted to prevent state updates after unmount
  const isMounted = useRef<boolean>(true);

  // The actual fetch function that respects throttling
  const fetchData = useCallback(async (force: boolean = false) => {
    // Skip if fetching is disabled
    if (!enabled) return;
    
    // If a fetch is already in progress and this is a forced refresh,
    // wait for the current fetch to complete instead of skipping
    if (fetchInProgress.current) {
      if (force) {
        logger.debug(`[useThrottledFetch:${key}] Waiting for in-progress fetch to complete before forcing refresh`);
        // Wait a bit and then try again
        await new Promise(resolve => setTimeout(resolve, 100));
        return fetchData(force);
      } else {
        logger.debug(`[useThrottledFetch:${key}] Fetch already in progress, using existing fetch`);
        return;
      }
    }

    const now = Date.now();
    const timeSinceLastFetch = now - lastFetchTime.current;

    // If not enough time has passed and this isn't forced, delay instead of skipping
    if (!force && timeSinceLastFetch < interval) {
      const delayTime = interval - timeSinceLastFetch;
      logger.debug(`[useThrottledFetch:${key}] Throttling fetch for ${delayTime}ms`);

      // Add a small delay to prevent overwhelming the API
      if (delayTime > 0) {
        // Use requestIdleCallback when available for better performance
        if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
          await new Promise(resolve => {
            window.requestIdleCallback(() => resolve(undefined), { timeout: Math.min(delayTime, 100) });
          });
        } else {
          // Fallback to setTimeout for browsers without requestIdleCallback
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      logger.debug(`[useThrottledFetch:${key}] Starting fetch after ${timeSinceLastFetch}ms`);
    }

    try {
      // Mark fetch as in progress
      fetchInProgress.current = true;
      setIsLoading(true);
      
      // Update last fetch time
      lastFetchTime.current = now;
      
      // Perform the actual fetch
      const result = await fetchFn();
      
      // Only update state if component is still mounted
      if (isMounted.current) {
        setData(result);
        setError(null);
      }
      
      return result;
    } catch (err) {
      logger.error(`[useThrottledFetch:${key}] Error fetching data:`, err);
      
      // Only update state if component is still mounted
      if (isMounted.current) {
        setError(err instanceof Error ? err : new Error(String(err)));
      }
      
      return null;
    } finally {
      // Add a small delay after fetch to prevent rapid consecutive calls
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        window.requestIdleCallback(() => {
          // Mark fetch as complete if component is still mounted
          if (isMounted.current) {
            setIsLoading(false);
            fetchInProgress.current = false;
          }
        }, { timeout: 50 });
      } else {
        // Mark fetch as complete if component is still mounted
        if (isMounted.current) {
          setIsLoading(false);
          fetchInProgress.current = false;
        }
      }
    }
  }, [fetchFn, interval, key, enabled]);

  // Manual refresh function that forces a fetch
  const refresh = useCallback(() => {
    return fetchData(true);
  }, [fetchData]); // Only fetchData is used in this callback

  // Run the initial fetch on mount if requested
  useEffect(() => {
    if (initialFetch && deps.length > 0) {
      fetchData();
    }
    // We intentionally spread deps here to allow dynamic dependencies
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFetch, deps.length, ...deps]);

  // Effect to clean up on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  return { data, isLoading, error, refresh };
}
