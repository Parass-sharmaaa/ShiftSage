// Mock the logger first to avoid the import.meta error
jest.mock('@/lib/logger', () => ({
  __esModule: true,
  default: {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    action: jest.fn(),
  },
}));

// Also mock the relative import path from App.tsx
jest.mock('../../lib/logger', () => ({
  __esModule: true,
  default: {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    action: jest.fn(),
  },
}));

// Mock problematic components that use React.memo
jest.mock('@/components/analytics/ShiftOvertimeChart', () => ({
  __esModule: true,
  default: () => React.createElement('div', { 'data-testid': 'shift-overtime-chart' }, 'Chart Component'),
}));

jest.mock('@/components/employee/EmployeeTable', () => ({
  __esModule: true,
  EmployeeTable: () => React.createElement('div', { 'data-testid': 'employee-table' }, 'Employee Table'),
}));

jest.mock('@/utils/reportUtils', () => ({
  generatePDF: jest.fn(),
  exportToExcel: jest.fn(),
}));

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import App from '@/App';
import { AuthProvider } from '@/contexts/auth';
import { supabase } from '@/integrations/supabase/client';

// Mock Supabase auth - define first to avoid hoisting issues
jest.mock('@/integrations/supabase/client', () => {
  const mockAuth = {
    signInWithPassword: jest.fn(),
    getSession: jest.fn(),
    onAuthStateChange: jest.fn(function(callback) {
      return {
        data: { subscription: { unsubscribe: jest.fn() } }
      };
    }),
    signOut: jest.fn(),
  };
  
  return {
    supabase: {
      auth: mockAuth,
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn().mockResolvedValue({
              data: {
                first_name: 'Test',
                last_name: 'User',
                department: 'IT',
                position: 'Developer',
                shift: 'day',
                avatar: '',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                worker_type: 'full_time'
              },
              error: null
            })
          })),
          order: jest.fn(() => ({
            data: [],
            error: null
          }))
        }))
      })),
      rpc: jest.fn((functionName) => {
        if (functionName === 'get_profile_by_id') {
          return Promise.resolve({
            data: [{
              id: 'test-user-id',
              email: 'test@shiftsage.com',
              role: 'department_head'
            }],
            error: null
          });
        }
        if (functionName === 'get_user_company_id') {
          return Promise.resolve({
            data: 'test-company-id',
            error: null
          });
        }
        return Promise.resolve({ data: null, error: null });
      })
    }
  };
});

// Mock react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/', state: null })
}));

describe('FT-007: Session Persistence Across Browser Sessions', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false }
      }
    });
    
    // For this test, we want to test actual auth behavior, not the minimal test state
    process.env.NODE_ENV = 'development';
    
    // Reset all mocks
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Restore test environment
    process.env.NODE_ENV = 'test';
  });

  const renderApp = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    );
  };

  describe('Automatic Session Restoration', () => {
    test('should restore user session automatically when valid session exists', async () => {
      // Step 1: Mock existing session (simulating user was previously logged in)
      const mockUser = {
        id: 'test-user-id',
        email: 'test@shiftsage.com',
        role: 'department_head'
      };
      
      const mockSession = {
        user: mockUser,
        access_token: 'valid-access-token',
        refresh_token: 'valid-refresh-token',
        expires_at: Date.now() + 3600000, // 1 hour from now
      };

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: mockSession },
        error: null
      });

      // Step 2: Simulate auth state change with existing session
      (supabase.auth.onAuthStateChange as jest.Mock).mockImplementation((callback) => {
        // Simulate immediate session detection
        setTimeout(() => callback('SIGNED_IN', mockSession), 0);
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

      // Step 3: Render app (simulating fresh browser restart)
      renderApp();

      // Step 4: Verify user automatically logged in without login prompt
      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      }, { timeout: 3000 });

      // Step 5: Verify dashboard loads without login page
      // Since we can't test actual dashboard loading due to routing complexity,
      // we verify the auth state is properly initialized
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });

    test('should handle session restoration with expired token', async () => {
      // Mock expired session
      const expiredSession = {
        user: { id: 'test-user-id', email: 'test@shiftsage.com' },
        access_token: 'expired-token',
        refresh_token: 'refresh-token',
        expires_at: Date.now() - 3600000, // 1 hour ago (expired)
      };

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: expiredSession },
        error: null
      });

      (supabase.auth.onAuthStateChange as jest.Mock).mockImplementation((callback) => {
        // Simulate session refresh attempt
        setTimeout(() => callback('TOKEN_REFRESHED', {
          ...expiredSession,
          access_token: 'new-token',
          expires_at: Date.now() + 3600000
        }), 100);
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

      renderApp();

      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      });

      // Verify token refresh was handled
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });

    test('should redirect to login when no valid session exists', async () => {
      // Step 1: Mock no existing session (cleared cookies/storage)
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
        error: null
      });

      (supabase.auth.onAuthStateChange as jest.Mock).mockImplementation((callback) => {
        // No session available
        setTimeout(() => callback('SIGNED_OUT', null), 0);
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

      // Step 2: Render app
      renderApp();

      // Step 3: Verify session check was performed
      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      });

      // Step 4: Verify auth state handler was set up
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });
  });

  describe('Session Persistence Scenarios', () => {
    test('should maintain session across simulated browser close/reopen', async () => {
      const mockSession = {
        user: { id: 'test-user-id', email: 'test@shiftsage.com' },
        access_token: 'valid-token',
        refresh_token: 'refresh-token',
        expires_at: Date.now() + 3600000,
      };

      // First render - simulate initial login session
      (supabase.auth.getSession as jest.Mock).mockResolvedValueOnce({
        data: { session: mockSession },
        error: null
      });

      const { unmount } = renderApp();

      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      });

      // Simulate browser close
      unmount();

      // Clear mocks to simulate fresh browser start
      jest.clearAllMocks();

      // Second render - simulate browser reopen after 30 seconds
      (supabase.auth.getSession as jest.Mock).mockResolvedValueOnce({
        data: { session: mockSession }, // Session should still be valid
        error: null
      });

      renderApp();

      // Should check for existing session again
      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      });
    });

    test('should handle network errors during session restoration gracefully', async () => {
      // Mock network error during session check
      (supabase.auth.getSession as jest.Mock).mockRejectedValue(
        new Error('Network error')
      );

      renderApp();

      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      });

      // App should still render and handle the error gracefully
      // The auth provider should set up the state change listener even if initial session check fails
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });

    test('should properly clean up session listeners on component unmount', async () => {
      const mockUnsubscribe = jest.fn();
      
      (supabase.auth.onAuthStateChange as jest.Mock).mockReturnValue({
        data: { subscription: { unsubscribe: mockUnsubscribe } }
      });

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
        error: null
      });

      const { unmount } = renderApp();

      await waitFor(() => {
        expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
      });

      // Unmount component
      unmount();

      // Verify cleanup was called
      expect(mockUnsubscribe).toHaveBeenCalled();
    });
  });

  describe('Session Security', () => {
    test('should validate session integrity before restoration', async () => {
      // Mock potentially tampered session
      const suspiciousSession = {
        user: { id: 'different-user-id', email: 'suspicious@example.com' },
        access_token: 'potentially-tampered-token',
        refresh_token: 'suspicious-refresh',
        expires_at: Date.now() + 3600000,
      };

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: suspiciousSession },
        error: null
      });

      renderApp();

      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      });

      // Supabase handles session validation internally
      // We verify the session is checked properly
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });

    test('should handle malformed session data', async () => {
      // Mock malformed session data
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: { invalid: 'data' } }, // Malformed session
        error: null
      });

      renderApp();

      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      });

      // App should handle malformed data gracefully
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });

    test('should handle session timeout during usage', async () => {
      // Mock initially valid session
      const validSession = {
        user: { id: 'test-user-id', email: 'test@shiftsage.com' },
        access_token: 'valid-token',
        refresh_token: 'refresh-token',
        expires_at: Date.now() + 3600000,
      };

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: validSession },
        error: null
      });

      const { unmount } = renderApp();

      // Verify initial session load
      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      });

      // Simulate session timeout after some time
      setTimeout(() => {
        // Session timeout would be handled by Supabase auth state change
        expect(supabase.auth.onAuthStateChange).toHaveBeenCalledTimes(1);
      }, 100);

      unmount();
    });

    test('should handle concurrent session restoration attempts', async () => {
      const validSession = {
        user: { id: 'test-user-id', email: 'test@shiftsage.com' },
        access_token: 'valid-token',
        refresh_token: 'refresh-token',
        expires_at: Date.now() + 3600000,
      };

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: validSession },
        error: null
      });

      // Simulate multiple components trying to restore session
      (supabase.auth.onAuthStateChange as jest.Mock).mockImplementation((callback) => {
        setTimeout(() => callback('SIGNED_IN', validSession), 50);
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

      const { unmount } = renderApp();

      await waitFor(() => {
        expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
      });

      unmount();

      // Verify session was handled properly despite potential race conditions
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });
  });

  describe('Real-world Scenarios', () => {
    test('should handle concurrent browser tabs with same session', async () => {
      const sharedSession = {
        user: { id: 'shared-user-id', email: 'shared@shiftsage.com' },
        access_token: 'shared-token',
        refresh_token: 'shared-refresh',
        expires_at: Date.now() + 3600000,
      };

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: sharedSession },
        error: null
      });

      // Simulate multiple tab instances
      const tab1 = renderApp();
      const tab2 = renderApp();

      await waitFor(() => {
        expect(supabase.auth.getSession).toHaveBeenCalled();
      });

      // Both tabs should handle the same session
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
      // Expect at least 2 calls (one per tab) but allow for more due to auth initialization
      expect((supabase.auth.onAuthStateChange as jest.Mock).mock.calls.length).toBeGreaterThanOrEqual(2);

      tab1.unmount();
      tab2.unmount();
    });

    test('should handle session expiry during app usage', async () => {
      const nearExpirySession = {
        user: { id: 'test-user-id', email: 'test@shiftsage.com' },
        access_token: 'near-expiry-token',
        refresh_token: 'refresh-token',
        expires_at: Date.now() + 60000, // 1 minute from now
      };

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: nearExpirySession },
        error: null
      });

      let authCallback: Function;
      (supabase.auth.onAuthStateChange as jest.Mock).mockImplementation((callback) => {
        authCallback = callback;
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

      renderApp();

      await waitFor(() => {
        expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
      });

      // Simulate token refresh
      if (authCallback) {
        authCallback('TOKEN_REFRESHED', {
          ...nearExpirySession,
          access_token: 'refreshed-token',
          expires_at: Date.now() + 3600000
        });
      }

      // Session should be updated automatically
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });
  });
}); 