// Jest setup file for test environment
// No unused imports or variables
// No 'any' types used

import '@testing-library/jest-dom';
import * as React from 'react';

// Make React available globally for components that use React.memo
(global as unknown as { React: typeof React }).React = React;

// Ensure React.memo is available
if (!React.memo) {
  (React as unknown as { memo: (component: unknown) => unknown }).memo = (component: unknown) => component;
}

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

// Store the original console.error
const originalConsoleError = console.error;

// Override console.error to filter out specific React warnings
console.error = (...args: unknown[]) => {
  const errorMessage = args[0];
  
  // Check if this is a warning about act(...) or other React warnings we want to suppress
  if (typeof errorMessage === 'string' && (
    errorMessage.includes('Warning: An update to') && errorMessage.includes('inside a test was not wrapped in act') ||
    errorMessage.includes('Warning: ReactDOM.render is deprecated') ||
    errorMessage.includes('Warning: An invalid form control') ||
    errorMessage.includes('Warning: React.createFactory') ||
    errorMessage.includes('not wrapped in act')
  )) {
    // Suppress the warning
    return;
  }
  
  // Otherwise, pass through to the original console.error
  originalConsoleError(...args);
};

// Mock for Lucide icons (compatible with Vitest and Jest)
(globalThis as unknown as { mockLucideReact: () => unknown }).mockLucideReact = () => ({
  User: () => React.createElement('div', { 'data-testid': 'mock-user-icon' }),
  // Add other icons as needed
});
