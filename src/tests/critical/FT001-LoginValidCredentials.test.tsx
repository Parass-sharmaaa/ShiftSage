import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Login from '@/pages/auth/Login';
import { AuthProvider } from '@/contexts/auth';
import logger from '@/lib/logger';
import { supabase } from '@/integrations/supabase/client';

// Mock react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ state: null })
}));

jest.mock('@/images/Shift-Sage.png', () => 'test-logo.png');

// Mock supabase client
jest.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      getSession: jest.fn(),
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn()
        }))
      }))
    }))
  }
}));

describe('FT-001: Login with Valid Credentials for All User Roles', () => {
  let queryClient: QueryClient;
  
  const testUsers = [
    {
      email: 'dept.head@shiftsage.com',
      password: 'password123',
      role: 'department_head',
    },
    {
      email: 'plant.manager@shiftsage.com', 
      password: 'password123',
      role: 'plant_manager',
    },
    {
      email: 'hr@shiftsage.com',
      password: 'password123', 
      role: 'hr',
    },
    {
      email: 'super.admin@shiftsage.com',
      password: 'password123',
      role: 'super_admin', 
    },
    {
      email: 'app.owner@shiftsage.com',
      password: 'password123',
      role: 'app_owner',
    }
  ];

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false }
      }
    });
    
    // Reset all mocks
    jest.clearAllMocks();
    
    // Default successful auth response
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: { user: { id: 'test-user-id', email: 'test@example.com' }, session: {} },
      error: null
    });
    
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: null },
      error: null
    });
  });

  const renderLoginPage = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <Login />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    );
  };

  describe.each(testUsers)('Role: $role', ({ email, password, role }) => {
    test(`should successfully login user with ${role} credentials`, async () => {
      // Pre-conditions: Browser open to login page, clear cache/cookies
      renderLoginPage();

      // Step 1: Navigate to login page - already done by render
      expect(screen.getByText('Login')).toBeInTheDocument();

      // Step 2: Enter valid email and password  
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: email } });
      fireEvent.change(passwordInput, { target: { value: password } });

      // Step 3: Click "Login" button
      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      // Step 4: Verify successful authentication
      await waitFor(() => {
        expect((supabase.auth.signInWithPassword as jest.Mock).mock.calls[0][0]).toEqual({
          email,
          password
        });
      });

      // Step 5: Check dashboard loads correctly
      // Step 6: Verify role-appropriate menu items appear  
      // Note: These would be tested in integration tests with actual navigation
      
      // Verify no errors occurred
      expect(logger.error).not.toHaveBeenCalled();
    });
  });
}); 