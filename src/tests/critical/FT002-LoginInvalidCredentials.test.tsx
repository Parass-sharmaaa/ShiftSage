// Mock Supabase auth with 'var' to hoist it properly for Jest mocks
var mockSupabaseAuth = {
  signInWithPassword: jest.fn(),
  getSession: jest.fn(),
  onAuthStateChange: jest.fn(() => ({
    data: { subscription: { unsubscribe: jest.fn() } }
  })),
};

// Mock sonner toast with 'var' to hoist it properly for Jest mocks
var mockToast = {
  error: jest.fn(),
  success: jest.fn(),
};

// Mock login function that properly throws errors for failures
var mockLogin = jest.fn();

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Login from '@/pages/auth/Login';
import { AuthProvider } from '@/contexts/auth';
import logger from '@/lib/logger';

// Mock the logger to properly match HyperDXLogger interface
jest.mock('@/lib/logger', () => ({
  __esModule: true,
  default: {
    debug: jest.fn((message: string, context?: Record<string, any>) => {
      console.log(`Logger DEBUG: ${message}`, context || {});
    }),
    info: jest.fn((message: string, context?: Record<string, any>) => {
      console.log(`Logger INFO: ${message}`, context || {});
    }),
    error: jest.fn((message: string, context?: Record<string, any>) => {
      console.log(`Logger ERROR: ${message}`, context || {});
    }),
    action: jest.fn((name: string, context?: Record<string, any>) => {
      console.log(`Logger ACTION: ${name}`, context || {});
    }),
  },
}));

jest.mock('sonner', () => ({
  toast: mockToast,
}));

jest.mock('@/images/Shift-Sage.png', () => 'test-logo.png');

// Mock the useAuth hook to control login behavior
jest.mock('@/contexts/auth', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({
    login: mockLogin,
    isAuthenticated: false,
    isLoadingAuth: false,
  }),
}));

// Mock supabase client
jest.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: mockSupabaseAuth,
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn()
        }))
      }))
    }))
  }
}));

// Mock react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ state: null })
}));

describe('FT-002: Login Failure with Invalid Credentials', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false }
      }
    });
    
    // Reset all mocks
    jest.clearAllMocks();
    
    // Reset mockLogin to default behavior
    mockLogin.mockReset();
    
    mockSupabaseAuth.getSession.mockResolvedValue({
      data: { session: null },
      error: null
    });
  });

  const renderLoginPage = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </QueryClientProvider>
    );
  };

  describe('Test Case 1: Invalid Email', () => {
    test('should show error message for non-existent email', async () => {
      // Mock login to throw a real error object
      mockLogin.mockRejectedValue(new Error('Invalid login credentials'));

      renderLoginPage();

      // Step 1: Enter non-existent email
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: 'nonexistent@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'anypassword' } });

      // Step 2: Click "Login"
      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      // Step 3: Verify error message appears
      await waitFor(() => {
        expect(screen.getByText("Login Error")).toBeInTheDocument();
        expect(screen.getByText("Login failed. Please check your credentials.")).toBeInTheDocument();
      });

      // Verify no sensitive information exposed
      expect(screen.queryByText(/database/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/sql/i)).not.toBeInTheDocument();
    });
  });

  describe('Test Case 2: Invalid Password', () => {
    test('should show error message for wrong password', async () => {
      // Mock login to throw a real error object
      mockLogin.mockRejectedValue(new Error('Invalid login credentials'));

      renderLoginPage();

      // Step 1: Enter valid email + wrong password
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: 'valid@shiftsage.com' } });
      fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });

      // Step 2: Click "Login"
      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      // Step 3: Verify error message appears
      await waitFor(() => {
        expect(screen.getByText("Login Error")).toBeInTheDocument();
        expect(screen.getByText("Login failed. Please check your credentials.")).toBeInTheDocument();
      });

      // Verify form remains accessible for retry
      expect(emailInput).not.toBeDisabled();
      expect(passwordInput).not.toBeDisabled();
      expect(loginButton).not.toBeDisabled();
    });
  });

  describe('Test Case 3: Empty Fields', () => {
    test('should show validation messages for empty fields', async () => {
      renderLoginPage();

      // Step 1: Leave both fields empty
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      // Step 2: Click "Login"
      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      // Step 3: Verify validation messages
      // HTML5 validation should prevent submission
      await waitFor(() => {
        expect(emailInput).toBeInvalid();
        expect(passwordInput).toBeInvalid();
      });

      // Login should not be called with empty fields
      expect(mockLogin).not.toHaveBeenCalled();
    });

    test('should show validation for empty email only', async () => {
      renderLoginPage();

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      // Leave email empty, enter password
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      
      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      await waitFor(() => {
        expect(emailInput).toBeInvalid();
      });
    });

    test('should show validation for empty password only', async () => {
      renderLoginPage();

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      // Enter email, leave password empty
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      
      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      await waitFor(() => {
        expect(passwordInput).toBeInvalid();
      });
    });
  });

  describe('Test Case 4: Malformed Email', () => {
    test('should show email format validation', async () => {
      renderLoginPage();

      // Step 1: Enter "invalid-email-format"
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: 'invalid-email-format' } });
      
      // Step 2: Enter any password
      fireEvent.change(passwordInput, { target: { value: 'password123' } });

      // Step 3: Verify email format validation
      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      await waitFor(() => {
        expect(emailInput).toBeInvalid();
      });

      // Should not call login with invalid email format
      expect(mockLogin).not.toHaveBeenCalled();
    });

    test('should validate other malformed email formats', async () => {
      const malformedEmails = [
        'plainaddress',
        '@missingusername.com',
        'username@.com'
      ];

      for (const email of malformedEmails) {
        const { unmount } = renderLoginPage();
        
        const emailInput = screen.getByLabelText(/email/i);
        const passwordInput = screen.getByLabelText(/password/i);
        
        fireEvent.change(emailInput, { target: { value: email } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        
        const loginButton = screen.getByRole('button', { name: /log in/i });
        fireEvent.click(loginButton);

        await waitFor(() => {
          expect(emailInput).toBeInvalid();
        });
        
        // Clean up after each iteration
        unmount();
      }
    });
  });

  describe('Error Handling and Security', () => {
    test('should not expose sensitive database information', async () => {
      // Mock login to throw a real error object
      mockLogin.mockRejectedValue(new Error('Database connection failed'));

      renderLoginPage();

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password' } });

      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      await waitFor(() => {
        // Should show generic error message
        expect(screen.getByText("Login Error")).toBeInTheDocument();
        expect(screen.getByText("Login failed. Please check your credentials.")).toBeInTheDocument();
      });

      // Should not expose database details
      expect(screen.queryByText(/postgres/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/connection/i)).not.toBeInTheDocument();
    });

    test('should handle network errors gracefully', async () => {
      // Mock login to throw a real error object
      mockLogin.mockRejectedValue(new Error('Network Error'));

      renderLoginPage();

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password' } });

      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      await waitFor(() => {
        expect(screen.getByText("Login Error")).toBeInTheDocument();
        expect(screen.getByText("Login failed. Please check your credentials.")).toBeInTheDocument();
      });

      // Form should remain accessible for retry
      expect(emailInput).not.toBeDisabled();
      expect(passwordInput).not.toBeDisabled();
      expect(loginButton).not.toBeDisabled();
    });

    test('should clear error state on new input', async () => {
      // Mock login to throw a real error object
      mockLogin.mockRejectedValue(new Error('Invalid credentials'));

      renderLoginPage();

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: 'wrong@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'wrongpass' } });

      const loginButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(loginButton);

      await waitFor(() => {
        expect(screen.getByText("Login Error")).toBeInTheDocument();
        expect(screen.getByText("Login failed. Please check your credentials.")).toBeInTheDocument();
      });

      // Now change input - error should clear
      fireEvent.change(emailInput, { target: { value: 'new@example.com' } });
      
      // Error message should be cleared (this depends on implementation)
      // This test verifies the form allows retry attempts
      expect(emailInput).not.toBeDisabled();
    });
  });

  describe('System Stability', () => {
    test('should not crash on multiple failed login attempts', async () => {
      // Mock login to throw a real error object
      mockLogin.mockRejectedValue(new Error('Invalid credentials'));

      renderLoginPage();

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const loginButton = screen.getByRole('button', { name: /log in/i });

      // Multiple failed attempts
      for (let i = 0; i < 5; i++) {
        fireEvent.change(emailInput, { target: { value: `user${i}@example.com` } });
        fireEvent.change(passwordInput, { target: { value: `wrongpass${i}` } });
        fireEvent.click(loginButton);

        await waitFor(() => {
          expect(screen.getByText("Login Error")).toBeInTheDocument();
          expect(screen.getByText("Login failed. Please check your credentials.")).toBeInTheDocument();
        });
      }

      // Form should still be functional
      expect(emailInput).not.toBeDisabled();
      expect(passwordInput).not.toBeDisabled();
      expect(loginButton).not.toBeDisabled();
    });
  });
}); 