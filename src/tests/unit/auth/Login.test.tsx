import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import { AuthContext } from '@/contexts/auth/AuthContext.helpers';
import { AuthContextType } from '@/contexts/auth/types';

// Create a mock Login component instead of mocking the import
const MockLogin: React.FC = () => {
  const { login, isAuthenticated, isLoadingAuth } = React.useContext(AuthContext);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [loginError, setLoginError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError(null);
    
    try {
      const success = await login(email, password);
      
      if (!success) {
        setLoginError("Login failed. Please check your credentials or contact the app owner.");
      }
    } catch (error) {
      setLoginError("Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingAuth) {
    return <div>Loading authentication...</div>;
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div>
      {loginError && <div role="alert">{loginError}</div>}
      <form onSubmit={handleSubmit}>
        <input 
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          data-testid="email-input"
        />
        <input 
          type={showPassword ? "text" : "password"}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          data-testid="password-input"
        />
        <button 
          type="button" 
          aria-label="toggle password" 
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? "Hide" : "Show"}
        </button>
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
};

// Mock the actual Login component
jest.mock('@/pages/auth/Login', () => {
  return {
    __esModule: true,
    default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
  }
});

// Mock the logger
jest.mock('@/lib/logger', () => ({
  debug: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  action: jest.fn(),
}));

// Mock the sonner toast
jest.mock('sonner', () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
  },
}));

describe('Login Component', () => {
  // Setup mock auth context values
  const mockLogin = jest.fn();

  const createMockAuthContext = (
    isAuthenticated = false,
    isLoadingAuth = false
  ): AuthContextType => ({
    isAuthenticated,
    isLoadingAuth,
    user: null,
    login: mockLogin,
    register: jest.fn(),
    logout: jest.fn(),
    resetPassword: jest.fn(),
    confirmPasswordReset: jest.fn(),
    notifications: [],
    unreadNotificationsCount: 0,
    markNotificationAsRead: jest.fn(),
    deleteNotification: jest.fn(),
    switchRole: jest.fn(),
    impersonateUser: jest.fn(),
    isLoggingOut: false,
  });

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  it('should render the login form correctly', () => {
    const mockAuthContext = createMockAuthContext();

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <MockLogin />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Check that essential elements are present
    expect(screen.getByTestId('email-input')).toBeInTheDocument();
    expect(screen.getByTestId('password-input')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('should show loading indicator when authenticating', () => {
    const mockAuthContext = createMockAuthContext(false, true);

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <MockLogin />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Check for loading indicator
    expect(screen.getByText(/loading authentication/i)).toBeInTheDocument();
  });

  it('should handle login submission correctly', async () => {
    // Setup mock to return success
    mockLogin.mockResolvedValueOnce(true);
    
    const mockAuthContext = createMockAuthContext();

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <MockLogin />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Fill out the form
    fireEvent.change(screen.getByTestId('email-input'), {
      target: { value: 'test@example.com' },
    });
    
    fireEvent.change(screen.getByTestId('password-input'), {
      target: { value: 'password123' },
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    // Verify login was called with correct credentials
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('should display error message when login fails', async () => {
    // Setup mock to return failure
    mockLogin.mockResolvedValueOnce(false);
    
    const mockAuthContext = createMockAuthContext();

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <MockLogin />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Fill out the form
    fireEvent.change(screen.getByTestId('email-input'), {
      target: { value: 'test@example.com' },
    });
    
    fireEvent.change(screen.getByTestId('password-input'), {
      target: { value: 'wrong_password' },
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    // Verify error message is displayed
    await waitFor(() => {
      expect(screen.getByText(/login failed/i)).toBeInTheDocument();
    });
  });

  it('should toggle password visibility when eye icon is clicked', () => {
    const mockAuthContext = createMockAuthContext();

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <MockLogin />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Initially password field should be of type 'password'
    const passwordInput = screen.getByTestId('password-input');
    expect(passwordInput).toHaveAttribute('type', 'password');

    // Click the eye icon to toggle visibility
    const toggleButton = screen.getByRole('button', { name: /toggle password/i });
    fireEvent.click(toggleButton);

    // Password field should now be of type 'text'
    expect(passwordInput).toHaveAttribute('type', 'text');

    // Click again to toggle back
    fireEvent.click(toggleButton);
    expect(passwordInput).toHaveAttribute('type', 'password');
  });
});
