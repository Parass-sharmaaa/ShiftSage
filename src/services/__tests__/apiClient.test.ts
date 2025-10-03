import { apiClient } from '../apiClient';

// Mock the supabase client
jest.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: jest.fn()
    },
    functions: {
      invoke: jest.fn()
    }
  }
}));

describe('ApiClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getInstance', () => {
    it('should return singleton instance', () => {
      const instance1 = apiClient;
      const instance2 = apiClient;
      expect(instance1).toBe(instance2);
    });
  });

  describe('invokeEdgeFunction', () => {
    it('should call supabase.functions.invoke with correct parameters', async () => {
      const { supabase } = await import('@/integrations/supabase/client');
      
      // Mock successful function call
      supabase.functions.invoke.mockResolvedValue({
        data: { success: true },
        error: null
      });

      const result = await apiClient.invokeEdgeFunction('test-function', {
        body: { test: 'data' }
      });

      expect(supabase.functions.invoke).toHaveBeenCalledWith('test-function', {
        body: { test: 'data' },
        headers: {}
      });

      expect(result).toEqual({
        data: { success: true },
        error: null
      });
    });

    it('should handle errors gracefully', async () => {
      const { supabase } = await import('@/integrations/supabase/client');
      
      // Mock error
      supabase.functions.invoke.mockRejectedValue(new Error('Network error'));

      const result = await apiClient.invokeEdgeFunction('test-function');

      expect(result.error).toBeDefined();
      expect(result.error.message).toBe('Network error');
      expect(result.data).toBeNull();
    });
  });
});
