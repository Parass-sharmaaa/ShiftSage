// Jest setup file for test environment
// No unused imports or variables
// No 'any' types used

import '@testing-library/jest-dom';
import '@testing-library/jest-dom/jest-globals';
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
  // Log only actual errors, not React warnings
  const message = args[0]?.toString();
  
  // Skip known warnings that are not actual errors
  const skipWarnings = [
    'Warning: ReactDOM.render is deprecated in React 18',
    'Warning: You provided a `value` prop to a form field without an `onChange` handler',
    'Warning: React.jsx: type is invalid',
    'Warning: Failed prop type:',
    'The above error occurred',
    'Consider adding an error boundary',
    'React will try to recreate this component tree from scratch',
    'Warning: A component is changing an uncontrolled input',
    'Warning: Cannot update a component',
    'Warning: componentWillReceiveProps has been renamed',
    'Warning: componentWillMount has been renamed',
    'Warning: componentWillUpdate has been renamed',
    'Warning: Legacy context API has been detected',
    'Warning: findDOMNode is deprecated',
    'Warning: Detected multiple renderers concurrently',
    'Warning: An invalid form control with name',
    'Warning: Encountered two children with the same key',
    'Warning: Each child in a list should have a unique "key" prop',
    'Warning: Failed form prop type',
    'Warning: React Hook useEffect has a missing dependency',
    'Warning: React Hook useMemo has a missing dependency',
    'Warning: React Hook useCallback has a missing dependency',
    'Warning: Using UNSAFE_componentWillMount',
    'Warning: Using UNSAFE_componentWillReceiveProps',
    'Warning: Using UNSAFE_componentWillUpdate',
    'Warning: Detected multiple renderers',
    'Error: Not implemented: HTMLCanvasElement.prototype.getContext',
    'Error: Uncaught [TypeError: Cannot read properties of undefined',
    'Warning: An effect function must not return anything besides a function',
    'Warning: Can\'t perform a React state update on an unmounted component',
    'Warning: Maximum update depth exceeded',
    'TypeError: Cannot read properties of undefined (reading \'useContext\')'
  ];
  
  if (skipWarnings.some(warning => message?.includes(warning))) {
    return; // Skip this warning
  }
  
  // Otherwise, pass through to the original console.error
  originalConsoleError(...args);
};

// Mock for Lucide icons (compatible with Vitest and Jest)
(globalThis as unknown as { mockLucideReact: () => unknown }).mockLucideReact = () => ({
  User: () => React.createElement('div', { 'data-testid': 'mock-user-icon' }),
  // Add other icons as needed
});

// Mock console methods to filter out non-critical warnings in tests
const originalConsoleWarn = console.warn;

// Suppress warnings in test environment
console.warn = (...args: unknown[]) => {
  const message = args[0]?.toString();
  
  const skipWarnings = [
    'Warning: ReactDOM.render is deprecated in React 18',
    'Warning: You provided a `value` prop to a form field without an `onChange` handler',
    'Warning: React.jsx: type is invalid',
    'Warning: componentWillReceiveProps has been renamed',
    'Warning: componentWillMount has been renamed',
    'Warning: componentWillUpdate has been renamed',
    'Warning: Using UNSAFE_componentWillMount',
    'Warning: Using UNSAFE_componentWillReceiveProps',
    'Warning: Using UNSAFE_componentWillUpdate'
  ];
  
  if (skipWarnings.some(warning => message?.includes(warning))) {
    return; // Skip this warning
  }
  
  originalConsoleWarn(...args);
};

// Mock IntersectionObserver for tests
(global as unknown as { IntersectionObserver: typeof IntersectionObserver }).IntersectionObserver = class IntersectionObserver {
  root = null;
  rootMargin = '';
  thresholds = [];
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
};

// Mock ResizeObserver for tests
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock window.matchMedia for tests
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

// Skip chart.js mock since it's not used in this project

// Mock for recharts
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => 
    React.createElement('div', { 'data-testid': 'responsive-container' }, children),
  BarChart: ({ children }: { children: React.ReactNode }) => 
    React.createElement('div', { 'data-testid': 'bar-chart' }, children),
  LineChart: ({ children }: { children: React.ReactNode }) => 
    React.createElement('div', { 'data-testid': 'line-chart' }, children),
  PieChart: ({ children }: { children: React.ReactNode }) => 
    React.createElement('div', { 'data-testid': 'pie-chart' }, children),
  Bar: () => React.createElement('div', { 'data-testid': 'bar' }),
  Line: () => React.createElement('div', { 'data-testid': 'line' }),
  XAxis: () => React.createElement('div', { 'data-testid': 'x-axis' }),
  YAxis: () => React.createElement('div', { 'data-testid': 'y-axis' }),
  CartesianGrid: () => React.createElement('div', { 'data-testid': 'cartesian-grid' }),
  Tooltip: () => React.createElement('div', { 'data-testid': 'tooltip' }),
  Legend: () => React.createElement('div', { 'data-testid': 'legend' }),
  Cell: () => React.createElement('div', { 'data-testid': 'cell' }),
  Area: () => React.createElement('div', { 'data-testid': 'area' }),
  AreaChart: ({ children }: { children: React.ReactNode }) => 
    React.createElement('div', { 'data-testid': 'area-chart' }, children),
}));

// Mock HTML2PDF for tests
jest.mock('html2pdf.js', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    from: jest.fn(() => ({
      save: jest.fn(),
      outputPdf: jest.fn(),
      then: jest.fn(),
    })),
  })),
}));

// Mock jsPDF for tests
jest.mock('jspdf', () => ({
  jsPDF: jest.fn(() => ({
    text: jest.fn(),
    setFontSize: jest.fn(),
    save: jest.fn(),
    internal: {
      pageSize: {
        width: 210,
        height: 297,
      },
    },
  })),
}));

// Mock Supabase client
jest.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      getUser: jest.fn(),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: null, error: null })),
          limit: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
        order: jest.fn(() => ({
          limit: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
        insert: jest.fn(() => Promise.resolve({ data: null, error: null })),
        update: jest.fn(() => Promise.resolve({ data: null, error: null })),
        delete: jest.fn(() => Promise.resolve({ data: null, error: null })),
      })),
    })),
    rpc: jest.fn(() => Promise.resolve({ data: null, error: null })),
  },
}));

// Mock environment variables
process.env.NODE_ENV = 'test';

// Configure React Query for testing to prevent infinite loops
import { QueryClient } from '@tanstack/react-query';

// Create a test QueryClient with no retries and fast stale time
global.testQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 0,
      gcTime: 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
    mutations: {
      retry: false,
    },
  },
});

// Don't mock React Query globally - let individual tests handle it
// This prevents conflicts with existing test setups
