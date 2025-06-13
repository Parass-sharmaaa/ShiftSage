/**
 * This file contains non-critical tests for Supabase helper utilities.
 * 
 * Note: While FT-007 covers Supabase session persistence, these tests focus on
 * the utility functions that help manage Supabase requests and authentication.
 * This file is kept for testing the core helper functions used throughout the app.
 */

// Mock the Supabase client
jest.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      refreshSession: jest.fn().mockResolvedValue({ data: {}, error: null }),
      signOut: jest.fn().mockResolvedValue({ error: null })
    }
  }
}));

import { throttledSupabaseRequest, safeAuthRequest } from '../utils/supabase-helpers';
import logger from '@/lib/logger';

jest.setTimeout(10000);
describe('Supabase Helpers', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.resetAllMocks();
  });

  describe('throttledSupabaseRequest', () => {
    it('should execute the request function and return its result', async () => {
      const mockResult = { data: [{ id: 1 }], error: null };
      const mockRequestFn = jest.fn().mockResolvedValue(mockResult);

      const result = await throttledSupabaseRequest('test-key', mockRequestFn);

      expect(mockRequestFn).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockResult);
    });

    it('should throttle requests with the same key', async () => {
      const mockResult1 = { data: [{ id: 1 }], error: null };
      
      const mockRequestFn1 = jest.fn().mockResolvedValue(mockResult1);
      const mockRequestFn2 = jest.fn().mockResolvedValue({ data: [{ id: 2 }], error: null });

      // First request
      const promise1 = throttledSupabaseRequest('same-key', mockRequestFn1);
      
      // Second request with same key before first completes
      const promise2 = throttledSupabaseRequest('same-key', mockRequestFn2);

      // Both should resolve to the result of the first request
      const [result1, result2] = await Promise.all([promise1, promise2]);
      
      expect(mockRequestFn1).toHaveBeenCalledTimes(1);
      expect(mockRequestFn2).toHaveBeenCalledTimes(0); // Should not be called
      expect(result1).toEqual(mockResult1);
      expect(result2).toEqual(mockResult1); // Should be the same as result1
    });

    it('should handle errors in the request function', async () => {
      const mockError = new Error('Test error');
      const mockRequestFn = jest.fn().mockRejectedValue(mockError);

      await expect(throttledSupabaseRequest('error-key', mockRequestFn))
        .rejects.toThrow(mockError);
      
      expect(mockRequestFn).toHaveBeenCalledTimes(1);
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('safeAuthRequest', () => {
    it('should execute the request function and return its result', async () => {
      const mockResult = { data: { user: { id: 1 } }, error: null };
      const mockRequestFn = jest.fn().mockResolvedValue(mockResult);

      const result = await safeAuthRequest(mockRequestFn);

      expect(mockRequestFn).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockResult);
    });

    it('should attempt to refresh the session on auth errors', async () => {
      const authError = { status: 401, message: 'Invalid JWT' };
      const mockRequestFn = jest.fn().mockRejectedValue(authError);
      
      // Get the mocked supabase client from our jest mock
      const { supabase } = jest.requireMock('../integrations/supabase/client');
      
      // Ensure the mock is properly set up
      jest.spyOn(supabase.auth, 'refreshSession').mockResolvedValue({ error: null });

      await expect(safeAuthRequest(mockRequestFn)).rejects.toEqual(authError);

      expect(mockRequestFn).toHaveBeenCalledTimes(1);
      expect(supabase.auth.refreshSession).toHaveBeenCalledTimes(1);
      expect(logger.error).toHaveBeenCalled();
    });
  });
});
