// Jest setup file for test environment
// No unused imports or variables
// No 'any' types used

// Import jest-dom matchers
import '@testing-library/jest-dom';
import React from 'react';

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
