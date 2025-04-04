
// Import jest-dom matchers
import '@testing-library/jest-dom';
import React from 'react';

// Extend Jest matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeInTheDocument(): R;
      toHaveClass(className: string): R;
      toBeDisabled(): R;
      // Add other matchers as needed
    }
  }
}

// Mock for Lucide icons
jest.mock('lucide-react', () => ({
  User: () => React.createElement('div', { 'data-testid': 'mock-user-icon' }),
  // Add other icons as needed
}));

// Suppress console errors during tests
const originalConsoleError = console.error;
console.error = (...args) => {
  if (
    /Warning.*not wrapped in act/i.test(args[0]) ||
    /Warning.*React.createFactory/i.test(args[0])
  ) {
    return;
  }
  originalConsoleError(...args);
};
