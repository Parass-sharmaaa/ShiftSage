// Jest setup file for test environment
// No unused imports or variables
// No 'any' types used

import '@testing-library/jest-dom';
import React from 'react';

// Mock import.meta.env globally for all test environments
Object.defineProperty(globalThis, 'import.meta.env', {
  value: {
    VITE_SUPABASE_URL: 'http://localhost:54321',
    VITE_SUPABASE_ANON_KEY: 'mock-anon-key',
    VITE_HYPERDX_API_KEY: 'mock-hyperdx-key',
    DEV: false,
    PROD: false,
    MODE: 'test'
  },
  writable: true,
  configurable: true
});

// Mock window.matchMedia for components that use it
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Silence console errors in tests unless they're intentional
const originalError = console.error;
beforeEach(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning: ReactDOM.render is deprecated') ||
      args[0].includes('Warning: An invalid form control'))
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterEach(() => {
  console.error = originalError;
});

// Global mocks for modules that use import.meta.env - placed before any imports
jest.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      refreshSession: jest.fn().mockResolvedValue({ data: {}, error: null }),
      signOut: jest.fn().mockResolvedValue({ error: null }),
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
      getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null })
    },
    from: jest.fn(() => ({
      select: jest.fn().mockResolvedValue({ data: [], error: null }),
      insert: jest.fn().mockResolvedValue({ data: [], error: null }),
      update: jest.fn().mockResolvedValue({ data: [], error: null }),
      delete: jest.fn().mockResolvedValue({ data: [], error: null }),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis()
    })),
    rpc: jest.fn().mockResolvedValue({ data: null, error: null })
  }
}));

// Mock for Lucide icons (compatible with Vitest and Jest)
(globalThis as unknown as { mockLucideReact: () => unknown }).mockLucideReact = () => ({
  User: () => React.createElement('div', { 'data-testid': 'mock-user-icon' }),
  // Add other icons as needed
});

// Suppress console errors during tests
const originalConsoleError = console.error;
console.error = (...args: unknown[]) => {
  if (
    typeof args[0] === 'string' &&
    (/Warning.*not wrapped in act/i.test(args[0]) ||
      /Warning.*React.createFactory/i.test(args[0]))
  ) {
    return;
  }
  originalConsoleError(...args);
};
